import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { allEvents, publicEvent } from "../data";
import { CODE_LENGTH, TICKET_CODE, useApp } from "../state";
import cardUrl from "../assets/card.png";
import posterUrl from "../assets/afterparty-poster.jpg";
import { CodeBoxes, MessageList, PhoneField, PrimaryButton, Screen, useGlassEnter } from "../components/ui";

function TicketDetailsCard({
  code,
  eventName,
  when,
  venue,
  mapsUrl,
  dress,
  hasTicket,
  showAtDoor,
  onBuyTickets,
}) {
  return (
    <div className="ticket-details">
      <p className="ticket-details-label">
        {hasTicket ? "Your ticket / Event details" : "Invite / Event details"}
      </p>
      <p className="ticket-details-event">{eventName}</p>
      <dl className="ticket-details-list">
        {hasTicket ? (
          <div className="ticket-details-row">
            <dt>Code</dt>
            <dd className="ticket-details-code">{code}</dd>
          </div>
        ) : null}
        <div className="ticket-details-row">
          <dt>When</dt>
          <dd>{when}</dd>
        </div>
        <div className="ticket-details-row">
          <dt>Location</dt>
          <dd>
            {venue}
            {mapsUrl ? (
              <>
                {" "}
                <a className="ticket-details-maps" href={mapsUrl} target="_blank" rel="noreferrer">
                  Open in Maps
                </a>
              </>
            ) : null}
          </dd>
        </div>
        <div className="ticket-details-row">
          <dt>Dress</dt>
          <dd>{dress}</dd>
        </div>
      </dl>
      {hasTicket ? (
        showAtDoor ? (
          <p className="ticket-details-door">Show at door — present this code for entry.</p>
        ) : (
          <p className="ticket-details-door">Digital access — open Comm Center updates below.</p>
        )
      ) : (
        <>
          <p className="ticket-details-door">
            Location unlocked with your invite. Door entry stays locked until you buy a ticket.
          </p>
          {onBuyTickets ? (
            <button className="ticket-details-buy" type="button" onClick={onBuyTickets}>
              Buy tickets
            </button>
          ) : null}
        </>
      )}
    </div>
  );
}

export function HomeScreen() {
  const navigate = useNavigate();
  const glass = useGlassEnter();
  const { grantCommAccess, findInvite } = useApp();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [noCodeHelp, setNoCodeHelp] = useState(false);

  function onCode(next) {
    const entered = next.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    setCode(entered);
    setError("");
    if (entered.length < CODE_LENGTH) return;
    const invite = findInvite(entered);
    if (invite) {
      grantCommAccess("invite", invite.code);
      navigate("/event", { state: { glass: true } });
    } else setError("That invite code isn’t valid.");
  }

  return (
    <div className={glass ? "glass-in" : "event-screen"}>
      <Screen>
        <button
          className="home-link home-link-host"
          type="button"
          onClick={() => navigate("/host-login", { state: { glass: true } })}
        >
          Host login
        </button>
        <div className="home-code">
          <p id="enter-code" className="home-code-help">
            Enter the 6 Digit Code from your Host's Invite
          </p>
          <CodeBoxes value={code} onChange={onCode} labelledBy="enter-code" length={CODE_LENGTH} />
          {error ? <p className="note">{error}</p> : null}
          <button
            className="home-no-code"
            type="button"
            onClick={() => setNoCodeHelp((open) => !open)}
          >
            Don’t have a code?
          </button>
          {noCodeHelp ? (
            <p className="home-no-code-detail">
              Ask your host for the invite to unlock location and updates before you buy. Door
              entry still needs a ticket. Already purchased? Open Comm Center with your name and
              phone.
            </p>
          ) : null}
        </div>
        <button
          className="home-link home-link-comm"
          type="button"
          onClick={() => navigate("/comm-login", { state: { glass: true } })}
        >
          Comm Center
        </button>
      </Screen>
    </div>
  );
}

export function EventScreen() {
  const navigate = useNavigate();
  const glass = useGlassEnter();
  const { commAccess } = useApp();

  return (
    <div className={glass ? "glass-in event-layout" : "event-screen event-layout"}>
      <Screen backTo="/" backState={{ glass: true }}>
        <div className="event-channel">
          <aside className="event-poster-panel">
            <img className="poster" src={posterUrl} alt="MumbaiAndarground Afterparty" />
          </aside>
          <div className="event-detail">
            <h1 className="event-title">{publicEvent.title}</h1>
            <div className="event-promo">
              <p className="event-when">{publicEvent.when}</p>
              <p className="event-lineup">{publicEvent.lineup}</p>
            </div>
            <div className="event-copy">
              <p>{publicEvent.description}</p>
            </div>
            <div className="cta-slot event-cta-stack">
              <PrimaryButton onClick={() => navigate("/checkout", { state: { glass: true } })}>
                Buy tickets
              </PrimaryButton>
              {commAccess ? (
                <button
                  className="event-comms-link"
                  type="button"
                  onClick={() => navigate("/comm", { state: { glass: true } })}
                >
                  View event updates
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </Screen>
    </div>
  );
}

export function CheckoutScreen() {
  const navigate = useNavigate();
  const glass = useGlassEnter();
  const { guest, setGuest, addPurchase, grantCommAccess, ticketType, setTicketType, activeInviteCode } =
    useApp();
  const [errors, setErrors] = useState({ name: "", phone: "" });
  const total = publicEvent.ticket + publicEvent.fee;

  function pay(event) {
    event.preventDefault();
    const name = guest.name.trim();
    const phoneDigits = guest.phone.replace(/\D/g, "");
    const nextErrors = {
      name: name ? "" : "Enter your name.",
      phone:
        phoneDigits.length === 10
          ? ""
          : phoneDigits.length === 0
            ? "Enter your phone number."
            : "Enter a 10-digit phone number.",
    };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.phone) return;

    addPurchase({
      name,
      phone: phoneDigits,
      ticketType,
      eventId: publicEvent.id,
      code: activeInviteCode || TICKET_CODE,
    });
    grantCommAccess("purchase", activeInviteCode || TICKET_CODE);
    navigate("/comm", { state: { glass: true } });
  }

  return (
    <div className={glass ? "glass-in" : "event-screen"}>
      <Screen
        backTo="/event"
        backState={{ glass: true }}
        cta={
          <PrimaryButton type="submit" form="checkout-form">
            Pay ${total}
          </PrimaryButton>
        }
      >
      <h1 className="screen-title checkout-title">{publicEvent.title}</h1>
      <form id="checkout-form" className="stack checkout" onSubmit={pay}>
        <label className="field">
          <span className="field-label">
            Name <span className="required mark">*</span>
          </span>
          <input
            className="text-input"
            value={guest.name}
            onChange={(event) => {
              setGuest({ ...guest, name: event.target.value });
              if (errors.name) setErrors((current) => ({ ...current, name: "" }));
            }}
          />
          {errors.name ? <p className="note field-error">{errors.name}</p> : null}
        </label>
        <div className="field">
          <span className="field-label">
            Phone <span className="required mark">*</span>
          </span>
          <PhoneField
            country={guest.country}
            phone={guest.phone}
            onCountry={(country) => setGuest({ ...guest, country })}
            onPhone={(phone) => {
              setGuest({ ...guest, phone });
              if (errors.phone) setErrors((current) => ({ ...current, phone: "" }));
            }}
          />
          {errors.phone ? <p className="note field-error">{errors.phone}</p> : null}
          <p className="hint">Required for location sharing. Stays private. SMS rates may apply.</p>
        </div>
        <fieldset className="field ticket-type">
          <legend className="field-label">
            Ticket type <span className="required mark">*</span>
          </legend>
          <label className="check ticket-type-option">
            <input
              type="radio"
              name="ticket-type"
              checked={ticketType === "door"}
              onChange={() => setTicketType("door")}
            />
            In-person (show code at door)
          </label>
          <label className="check ticket-type-option">
            <input
              type="radio"
              name="ticket-type"
              checked={ticketType === "digital"}
              onChange={() => setTicketType("digital")}
            />
            Digital only (Comm Center access)
          </label>
        </fieldset>
        <div className="breakdown">
          <div className="split">
            <span>Ticket</span>
            <span>${publicEvent.ticket}</span>
          </div>
          <div className="split">
            <span>Fees</span>
            <span>${publicEvent.fee}</span>
          </div>
          <div className="split">
            <span>Payment</span>
            <span className="pay-right">
              <img className="card-mark" src={cardUrl} alt="Mastercard" />
              **** 6497
            </span>
          </div>
          <div className="split">
            <span>Total</span>
            <span className="total">${total}</span>
          </div>
        </div>
        <p className="hint">
          After payment you unlock door entry and return to Comm Center. Invite already showed
          location; come back later with the same name and phone.
        </p>
      </form>
      </Screen>
    </div>
  );
}

export function CommLoginScreen() {
  const navigate = useNavigate();
  const glass = useGlassEnter();
  const { guest, setGuest, grantCommAccess } = useApp();
  const [errors, setErrors] = useState({ name: "", phone: "" });

  function submit(event) {
    event.preventDefault();
    const name = guest.name.trim();
    const phoneDigits = guest.phone.replace(/\D/g, "");
    const nextErrors = {
      name: name ? "" : "Enter the name from your ticket purchase.",
      phone:
        phoneDigits.length === 10
          ? ""
          : "Enter the 10-digit phone from your ticket purchase.",
    };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.phone) return;

    grantCommAccess("account");
    navigate("/comm", { state: { glass: true } });
  }

  return (
    <div className={glass ? "glass-in" : "event-screen"}>
      <Screen
        backTo="/"
        backState={{ glass: true }}
        cta={
          <PrimaryButton type="submit" form="comm-login">
            Enter
          </PrimaryButton>
        }
      >
      <h1 className="screen-title">Comm Center</h1>
      <p className="screen-hint">Sign in with the name and phone from your purchase to see all your events.</p>
      <form id="comm-login" className="stack login" onSubmit={submit}>
        <label className="field">
          <span className="field-label">Name</span>
          <input
            className="text-input"
            value={guest.name}
            onChange={(event) => {
              setGuest({ ...guest, name: event.target.value });
              if (errors.name) setErrors((current) => ({ ...current, name: "" }));
            }}
          />
          {errors.name ? <p className="note field-error">{errors.name}</p> : null}
        </label>
        <div className="field">
          <span className="field-label">Phone</span>
          <PhoneField
            country={guest.country}
            phone={guest.phone}
            onCountry={(country) => setGuest({ ...guest, country })}
            onPhone={(phone) => {
              setGuest({ ...guest, phone });
              if (errors.phone) setErrors((current) => ({ ...current, phone: "" }));
            }}
          />
          {errors.phone ? <p className="note field-error">{errors.phone}</p> : null}
          <p className="hint">Update your phone number here if it has changed.</p>
        </div>
      </form>
      </Screen>
    </div>
  );
}

export function CommCenterScreen() {
  const navigate = useNavigate();
  const glass = useGlassEnter();
  const { messages, toggleRead, commAccess, accessSource, ticketType, purchases, activeInviteCode } =
    useApp();
  const hasTicket = purchases.length > 0 || accessSource === "purchase" || accessSource === "account";
  const inviteOnly = accessSource === "invite" && purchases.length === 0;
  const visibleEvents = inviteOnly
    ? allEvents.filter((event) => event.id === publicEvent.id)
    : allEvents;
  const grouped = visibleEvents
    .map((event) => ({
      event,
      thread: messages.filter((message) => {
        if (message.eventId !== event.id) return false;
        if (inviteOnly && message.id === "ticket") return false;
        return true;
      }),
    }))
    .filter((group) => group.thread.length > 0);
  const [openId, setOpenId] = useState(() => {
    const withUnread = grouped.find((group) => group.thread.some((message) => message.unread));
    return withUnread?.event.id ?? grouped[0]?.event.id ?? null;
  });
  const latestPurchase = purchases[purchases.length - 1];
  const showAtDoor = hasTicket && (latestPurchase?.ticketType ?? ticketType) !== "digital";
  const ticketEventId = latestPurchase?.eventId || publicEvent.id;
  const ticketEvent =
    allEvents.find((event) => event.id === ticketEventId) ||
    allEvents.find((event) => event.id === publicEvent.id);
  const ticketEventName = ticketEvent?.name || publicEvent.title.replace(/\n/g, " ");
  const doorCode = latestPurchase?.code || activeInviteCode || TICKET_CODE;

  if (!commAccess) return <Navigate to="/comm-login" replace />;

  return (
    <div className={glass ? "glass-in" : "event-screen"}>
      <Screen backTo="/" backLabel="enter new event" backState={{ glass: true }}>
        <h1 className="screen-title">Comm Center</h1>
        <TicketDetailsCard
          code={doorCode}
          eventName={ticketEventName}
          when={publicEvent.when}
          venue={publicEvent.venue}
          mapsUrl={publicEvent.mapsUrl}
          dress={publicEvent.dress}
          hasTicket={!inviteOnly && hasTicket}
          showAtDoor={showAtDoor}
          onBuyTickets={
            inviteOnly
              ? () => navigate("/event", { state: { glass: true } })
              : undefined
          }
        />
        {grouped.length === 0 ? (
          <div className="thread-empty">
            <p className="empty-copy">No comms yet.</p>
          </div>
        ) : (
          <div className="comm-events">
            {grouped.map(({ event, thread }) => {
              const open = openId === event.id;
              const unread = thread.filter((message) => message.unread).length;
              const meta =
                unread > 0
                  ? `${thread.length} · ${unread} new`
                  : `${thread.length} ${thread.length === 1 ? "comm" : "comms"}`;

              return (
                <section className={open ? "comm-event is-open" : "comm-event"} key={event.id}>
                  <button
                    className="comm-event-toggle"
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : event.id)}
                  >
                    <span className="comm-event-title">{event.name}</span>
                    <span className="comm-event-meta">{meta}</span>
                    <span className="comm-event-caret" aria-hidden="true">
                      {open ? "–" : "+"}
                    </span>
                  </button>
                  {open ? <MessageList messages={thread} onToggle={toggleRead} /> : null}
                </section>
              );
            })}
          </div>
        )}
      </Screen>
    </div>
  );
}
