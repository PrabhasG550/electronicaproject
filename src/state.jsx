import { createContext, useContext, useMemo, useState } from "react";
import { hostEvents as seedHostEvents } from "./data";

export const TICKET_CODE = "123123";
export const CODE_LENGTH = 6;

function makeInviteCode(existing) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let next = "";
  do {
    next = Array.from({ length: CODE_LENGTH }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
  } while (existing.some((invite) => invite.code === next));
  return next;
}

export const COMM_GUEST = {
  name: "",
  phone: "",
  country: "+91",
};

export const CURRENCIES = [
  { code: "USD", label: "US (USD)", symbol: "$" },
  { code: "INR", label: "India (INR)", symbol: "₹" },
  { code: "EUR", label: "EU (EUR)", symbol: "€" },
];

export const HOST = {
  email: "electronica@gmail.com",
  password: "electronica12",
};

export const HOST_DRAFT = {
  name: "",
  email: "",
  password: "",
};

const INITIAL_MESSAGES = [
  {
    id: "location",
    eventId: "afterparty",
    date: "10/19/2026 - 10:23 AM",
    subject: "Location",
    body: "214 W Dickson St, Fayetteville, AR 72701\n\nCome up the first flight of stairs next to the yellow street light. Have your ticket ready.",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=214+W+Dickson+St,+Fayetteville,+AR+72701",
    address: "214 W Dickson St, Fayetteville, AR 72701",
    unread: true,
  },
  {
    id: "ticket",
    eventId: "afterparty",
    date: "10/17/2026 - 10:23 AM",
    subject: "Ticket Code",
    body: `Thank you for the ticket purchase. Here is the code to present at the venue:\n\n${TICKET_CODE}`,
    unread: false,
  },
  {
    id: "theme",
    eventId: "afterparty",
    date: "10/14/2026 - 10:23 AM",
    subject: "Come Prepared.",
    body: "The theme is all black. come prepared for darkness.",
    unread: false,
  },
  {
    id: "debut-thanks",
    eventId: "debut",
    date: "08/22/2025 - 11:04 PM",
    subject: "Thank you",
    body: "Thank you for coming to MAG Debut. Safe travels home.",
    unread: false,
  },
  {
    id: "debut-doors",
    eventId: "debut",
    date: "08/22/2025 - 6:10 PM",
    subject: "Doors",
    body: "Doors at 9. Wristbands at the side entrance on 2nd Ave.",
    unread: false,
  },
];

const AppContext = createContext(null);

export function AppState({ children }) {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [guest, setGuest] = useState(COMM_GUEST);
  const [hostDraft, setHostDraft] = useState(HOST_DRAFT);
  const [hosts, setHosts] = useState([HOST]);
  const [hostAuthenticated, setHostAuthenticated] = useState(false);
  const [purchases, setPurchases] = useState([]);
  const [commAccess, setCommAccess] = useState(false);
  const [accessSource, setAccessSource] = useState(null);
  const [activeInviteCode, setActiveInviteCode] = useState(TICKET_CODE);
  const [currency, setCurrency] = useState("USD");
  const [ticketType, setTicketType] = useState("door");
  const [inviteCodes, setInviteCodes] = useState([
    {
      id: "invite-default",
      code: TICKET_CODE,
      eventId: "afterparty",
      createdAt: "11/15/2026 - 12:00 PM",
    },
  ]);
  const [eventsByStatus, setEventsByStatus] = useState({
    upcoming: [...seedHostEvents.upcoming],
    past: [...seedHostEvents.past],
  });

  const api = useMemo(
    () => ({
      messages,
      guest,
      setGuest,
      hostDraft,
      setHostDraft,
      hosts,
      hostAuthenticated,
      purchases,
      commAccess,
      accessSource,
      activeInviteCode,
      currency,
      setCurrency,
      ticketType,
      setTicketType,
      inviteCodes,
      eventsByStatus,
      toggleRead(id) {
        setMessages((current) =>
          current.map((message) =>
            message.id === id ? { ...message, unread: !message.unread } : message,
          ),
        );
      },
      addMessage(message) {
        setMessages((current) => [{ ...message, unread: true }, ...current]);
      },
      loginHost({ email, password }) {
        const cleanedEmail = email.trim().toLowerCase();
        const match = hosts.find(
          (host) => host.email.trim().toLowerCase() === cleanedEmail && host.password === password,
        );
        if (!match) return false;
        setHostAuthenticated(true);
        setHostDraft(HOST_DRAFT);
        return true;
      },
      logoutHost() {
        setHostAuthenticated(false);
        setHostDraft(HOST_DRAFT);
      },
      registerHost(host) {
        setHosts((current) => [...current, host]);
        setHostAuthenticated(true);
        setHostDraft(HOST_DRAFT);
      },
      generateInviteCode(eventId, count = 1) {
        const upcoming = eventsByStatus.upcoming.some((event) => event.id === eventId);
        if (!upcoming) return [];
        const amount = Math.max(1, Math.min(50, Math.floor(Number(count) || 1)));
        const created = [];
        const existing = [...inviteCodes];
        const stamp = formatStamp(new Date());
        for (let index = 0; index < amount; index += 1) {
          const code = makeInviteCode(existing);
          const invite = {
            id: `invite-${Date.now()}-${index}`,
            code,
            eventId: eventId || "afterparty",
            createdAt: stamp,
          };
          existing.unshift(invite);
          created.push(invite);
        }
        setInviteCodes((current) => [...created, ...current]);
        return created;
      },
      rescheduleEvent(eventId) {
        setEventsByStatus((current) => {
          const event = current.past.find((item) => item.id === eventId);
          if (!event) return current;
          return {
            upcoming: [event, ...current.upcoming],
            past: current.past.filter((item) => item.id !== eventId),
          };
        });
      },
      findInvite(code) {
        const cleaned = code.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
        return inviteCodes.find((invite) => invite.code.toUpperCase() === cleaned) || null;
      },
      addPurchase({ name, phone, ticketType: kind, eventId, code }) {
        const ticket = {
          name: name.trim(),
          phone: phone.replace(/\D/g, ""),
          code: code || activeInviteCode || TICKET_CODE,
          ticketType: kind || "door",
          eventId: eventId || "afterparty",
        };
        setPurchases((current) => [...current, ticket]);
        setAccessSource("purchase");
      },
      grantCommAccess(source = "account", inviteCode = null) {
        setCommAccess(true);
        setAccessSource(source);
        if (inviteCode) setActiveInviteCode(inviteCode);
      },
    }),
    [
      messages,
      guest,
      hostDraft,
      hosts,
      hostAuthenticated,
      purchases,
      commAccess,
      accessSource,
      activeInviteCode,
      currency,
      ticketType,
      inviteCodes,
      eventsByStatus,
    ],
  );

  return <AppContext.Provider value={api}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}

export function formatStamp(date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const suffix = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${month}/${day}/${year} - ${hours}:${minutes} ${suffix}`;
}
