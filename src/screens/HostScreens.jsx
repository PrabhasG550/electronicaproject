import { useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { CURRENCIES, formatStamp, useApp } from "../state";
import posterUrl from "../assets/afterparty-poster.jpg";
import { Caret, MessageList, PrimaryButton, Screen, useGlassEnter } from "../components/ui";

const EVENT_THUMBS = {
  afterparty: posterUrl,
};

export function HostLoginScreen() {
  const navigate = useNavigate();
  const glass = useGlassEnter();
  const { hostAuthenticated, hostDraft, setHostDraft, loginHost } = useApp();
  const [error, setError] = useState("");

  if (hostAuthenticated) {
    return <Navigate to="/host" replace />;
  }

  function submit(event) {
    event.preventDefault();
    const ok = loginHost({
      email: hostDraft.email,
      password: hostDraft.password,
    });
    if (!ok) {
      setError("Email or password is incorrect.");
      return;
    }
    setError("");
    navigate("/host");
  }

  return (
    <div className={glass ? "glass-in" : "event-screen"}>
      <Screen
        backTo="/"
        backState={{ glass: true }}
        cta={
          <div className="auth-actions">
            <button className="text-link auth-signup" type="button" onClick={() => navigate("/host-signup")}>
              Sign Up
            </button>
            <PrimaryButton type="submit" form="host-login">
              Login
            </PrimaryButton>
          </div>
        }
      >
      <h1 className="screen-title">Host</h1>
      <form id="host-login" className="stack center-form" onSubmit={submit}>
        <label className="field">
          <span className="field-label">Email</span>
          <input
            className="text-input"
            type="email"
            autoComplete="username"
            value={hostDraft.email}
            onChange={(event) => {
              setError("");
              setHostDraft({ ...hostDraft, email: event.target.value });
            }}
          />
        </label>
        <label className="field">
          <span className="field-label">Password</span>
          <input
            className="text-input"
            type="password"
            autoComplete="current-password"
            value={hostDraft.password}
            onChange={(event) => {
              setError("");
              setHostDraft({ ...hostDraft, password: event.target.value });
            }}
          />
        </label>
        {error ? <p className="note field-error">{error}</p> : null}
      </form>
      </Screen>
    </div>
  );
}

export function HostSignupScreen() {
  const navigate = useNavigate();
  const { registerHost, hostDraft, setHostDraft } = useApp();
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!hostDraft.name.trim() || !hostDraft.email.includes("@") || hostDraft.password.length < 4) {
      setError("Enter a name, email, and a password of at least 4 characters.");
      return;
    }
    registerHost({ email: hostDraft.email.trim(), password: hostDraft.password });
    navigate("/host");
  }

  return (
    <Screen
      backTo="/host-login"
      cta={
        <PrimaryButton type="submit" form="host-signup">
          Create account
        </PrimaryButton>
      }
    >
      <h1 className="screen-title">New host</h1>
      <form id="host-signup" className="stack login" onSubmit={submit}>
        <label className="field">
          <span className="field-label">Name</span>
          <input
            className="text-input"
            value={hostDraft.name}
            onChange={(event) => setHostDraft({ ...hostDraft, name: event.target.value })}
          />
        </label>
        <label className="field">
          <span className="field-label">Email</span>
          <input
            className="text-input"
            type="email"
            value={hostDraft.email}
            onChange={(event) => setHostDraft({ ...hostDraft, email: event.target.value })}
          />
        </label>
        <label className="field">
          <span className="field-label">Password</span>
          <input
            className="text-input"
            type="password"
            value={hostDraft.password}
            onChange={(event) => setHostDraft({ ...hostDraft, password: event.target.value })}
          />
        </label>
        {error ? <p className="note">{error}</p> : null}
      </form>
    </Screen>
  );
}

export function DashboardScreen() {
  const navigate = useNavigate();
  return (
    <Screen backTo="/host-login">
      <h1 className="screen-title">MumbaiAndarground</h1>
      <div className="stats">
        <div className="stat">
          <span>Revenue</span>
          <strong>$2,000,000</strong>
        </div>
        <div className="stat">
          <span>Events</span>
          <strong>3</strong>
        </div>
        <div className="stat">
          <span>Attendees</span>
          <strong>20,000</strong>
        </div>
      </div>
      <div className="menu">
        <button className="row" type="button" onClick={() => navigate("/events")}>
          Events
        </button>
        <button className="row" type="button" onClick={() => navigate("/finance")}>
          Finance
        </button>
        <button className="row" type="button" onClick={() => navigate("/comms")}>
          Message ticket holders
        </button>
        <button className="row" type="button" onClick={() => navigate("/invites")}>
          Invite codes
        </button>
      </div>
    </Screen>
  );
}

export function InvitesScreen() {
  const { inviteCodes, generateInviteCode, eventsByStatus } = useApp();
  const upcoming = eventsByStatus.upcoming;
  const [eventId, setEventId] = useState(upcoming[0]?.id || "");
  const [copiedId, setCopiedId] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [batchCount, setBatchCount] = useState("1");
  const selectedId = upcoming.some((event) => event.id === eventId) ? eventId : upcoming[0]?.id || "";
  const selectedEvent = upcoming.find((event) => event.id === selectedId);
  const visible = inviteCodes.filter((invite) => invite.eventId === selectedId);

  function onGenerate() {
    if (!selectedId) return;
    const count = Math.max(1, Math.min(50, Math.floor(Number(batchCount) || 1)));
    setBatchCount(String(count));
    generateInviteCode(selectedId, count);
    setCopiedId("");
  }

  async function copyCode(invite) {
    if (!navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(invite.code);
      setCopiedId(invite.id);
    } catch {
      setCopiedId("");
    }
  }

  return (
    <Screen backTo="/host">
      <h1 className="screen-title">Invite codes</h1>
      <p className="screen-hint">
        Generate invites for upcoming events only. Reschedule a past event first if you need new
        codes for it.
      </p>
      {upcoming.length === 0 ? (
        <p className="empty-copy">No upcoming events. Reschedule a past show from Events.</p>
      ) : (
        <>
          <div className="invite-event-field">
            <span className="field-label" id="invite-event-label">
              Upcoming event
            </span>
            <div className="invite-event-control">
              <button
                className={pickerOpen ? "invite-event-trigger is-open" : "invite-event-trigger"}
                type="button"
                aria-labelledby="invite-event-label"
                aria-expanded={pickerOpen}
                aria-haspopup="listbox"
                onClick={() => setPickerOpen((open) => !open)}
              >
                <span className="invite-event-value">{selectedEvent?.name || "Choose an event"}</span>
                <Caret />
              </button>
              {pickerOpen ? (
                <div className="invite-event-menu" role="listbox" aria-labelledby="invite-event-label">
                  {upcoming.map((event) => (
                    <button
                      key={event.id}
                      className={
                        event.id === selectedId
                          ? "invite-event-option is-selected"
                          : "invite-event-option"
                      }
                      type="button"
                      role="option"
                      aria-selected={event.id === selectedId}
                      onClick={() => {
                        setEventId(event.id);
                        setPickerOpen(false);
                      }}
                    >
                      {event.name}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          <div className="invite-actions">
            <PrimaryButton onClick={onGenerate}>Generate New Code</PrimaryButton>
            <label className="invite-batch">
              <span className="invite-batch-label">Qty</span>
              <input
                className="invite-batch-input"
                type="number"
                inputMode="numeric"
                min="1"
                max="50"
                value={batchCount}
                aria-label="Number of codes to generate"
                onChange={(event) => setBatchCount(event.target.value)}
              />
            </label>
          </div>
          <div className="invite-list">
            {visible.length === 0 ? (
              <p className="empty-copy">No invites for this event yet.</p>
            ) : (
              visible.map((invite) => (
                <button
                  className="invite-row"
                  type="button"
                  key={invite.id}
                  onClick={() => copyCode(invite)}
                >
                  <span className="invite-code">{invite.code}</span>
                  <span className="invite-meta">
                    {copiedId === invite.id ? "Copied" : invite.createdAt}
                  </span>
                </button>
              ))
            )}
          </div>
        </>
      )}
    </Screen>
  );
}

function EventTabs({ tab, setTab }) {
  return (
    <div className="tabs" role="tablist">
      {["upcoming", "past"].map((key) => (
        <button
          key={key}
          className={tab === key ? "tab active" : "tab"}
          type="button"
          role="tab"
          aria-selected={tab === key}
          onClick={() => setTab(key)}
        >
          {key === "upcoming" ? "Upcoming" : "Past"}
        </button>
      ))}
    </div>
  );
}

export function EventsScreen() {
  const { eventsByStatus, rescheduleEvent } = useApp();
  const [tab, setTab] = useState("upcoming");
  const events = eventsByStatus[tab];
  return (
    <Screen backTo="/host">
      <h1 className="screen-title">Events</h1>
      <EventTabs tab={tab} setTab={setTab} />
      <div className={tab === "past" ? "events-grid events-grid-past" : "events-stack"}>
        {events.map((event) => (
          <article className="event-card" key={event.id}>
            {EVENT_THUMBS[event.id] ? (
              <img className="thumb" src={EVENT_THUMBS[event.id]} alt="" />
            ) : (
              <div className="thumb" role="img" aria-label="" />
            )}
            <h2 className="event-name">{event.name}</h2>
            <div className="meta">
              <span>{event.attendees.toLocaleString("en-US")} attendees</span>
              <span>{event.revenue} revenue</span>
            </div>
            {tab === "past" ? (
              <button
                className="event-reschedule"
                type="button"
                onClick={() => {
                  rescheduleEvent(event.id);
                  setTab("upcoming");
                }}
              >
                Reschedule
              </button>
            ) : null}
          </article>
        ))}
      </div>
    </Screen>
  );
}

export function FinanceScreen() {
  const { currency, setCurrency } = useApp();
  const [status, setStatus] = useState("");
  const active = CURRENCIES.find((item) => item.code === currency) || CURRENCIES[0];
  const available = { USD: 3400, INR: 283000, EUR: 3140 }[active.code];
  const pending = { USD: 2900, INR: 241000, EUR: 2680 }[active.code];

  function money(amount) {
    return `${active.symbol}${amount.toLocaleString("en-US")}`;
  }

  return (
    <Screen backTo="/host">
      <h1 className="screen-title">Finance</h1>
      <div className="finance-list">
        <div className="finance-row">Available: {money(available)}</div>
        <div className="finance-row">Pending: {money(pending)}</div>
        <label className="finance-row finance-currency">
          <span>Currency</span>
          <select
            className="currency-select"
            aria-label="Payment currency"
            value={active.code}
            onChange={(event) => {
              setCurrency(event.target.value);
              setStatus(`Currency set to ${event.target.value}.`);
            }}
          >
            {CURRENCIES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="finance-gap" />
      <div className="finance-list">
        <button
          className="finance-row finance-action"
          type="button"
          onClick={() => setStatus(`Transfer started for ${money(500)}.`)}
        >
          Transfers
        </button>
        <button
          className="finance-row finance-action"
          type="button"
          onClick={() => setStatus(`Payout requested for ${money(available)}.`)}
        >
          Payout
        </button>
        <button
          className="finance-row finance-action"
          type="button"
          onClick={() => setStatus(`Withdraw queued for ${money(available)}.`)}
        >
          Withdraw
        </button>
      </div>
      {status ? <p className="finance-status">{status}</p> : null}
    </Screen>
  );
}

export function SendCommsScreen() {
  const navigate = useNavigate();
  const { messages, eventsByStatus } = useApp();
  const [tab, setTab] = useState("upcoming");
  const events = eventsByStatus[tab];
  const firstUpcoming = eventsByStatus.upcoming[0];
  return (
    <Screen
      backTo="/host"
      cta={
        firstUpcoming ? (
          <PrimaryButton onClick={() => navigate(`/comms/${firstUpcoming.id}/new`)}>
            New message
          </PrimaryButton>
        ) : null
      }
    >
      <h1 className="screen-title">Message ticket holders</h1>
      <p className="screen-hint">Pick an event, or start a new message for the next upcoming show.</p>
      <EventTabs tab={tab} setTab={setTab} />
      {events.map((event) => {
        const sent = messages.filter((message) => message.eventId === event.id).length;
        return (
          <button className="event-card comms-pick" type="button" key={event.id} onClick={() => navigate(`/comms/${event.id}`)}>
            <h2 className="event-name">{event.name}</h2>
            <div className="meta">
              <span>{sent === 0 ? "No messages yet" : `${sent} sent`}</span>
            </div>
          </button>
        );
      })}
    </Screen>
  );
}

function findEvent(id, eventsByStatus) {
  return [...eventsByStatus.past, ...eventsByStatus.upcoming].find((event) => event.id === id);
}

export function CommThreadScreen() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { messages, eventsByStatus } = useApp();
  const event = findEvent(eventId, eventsByStatus);
  const thread = messages.filter((message) => message.eventId === eventId);

  if (!event) return null;

  return (
    <Screen
      backTo="/comms"
      cta={<PrimaryButton onClick={() => navigate(`/comms/${eventId}/new`)}>Write message</PrimaryButton>}
    >
      <h1 className="screen-title thread-title">{event.name}</h1>
      <MessageList messages={thread} />
    </Screen>
  );
}

export function NewCommScreen() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { addMessage } = useApp();
  const whenRef = useRef(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [schedule, setSchedule] = useState(false);
  const [when, setWhen] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!subject.trim() || !body.trim() || (schedule && !when)) {
      setError("Add a subject and message. Choose a time if you schedule it.");
      return;
    }
    const date = schedule ? new Date(when) : new Date();
    addMessage({
      id: `comm-${Date.now()}`,
      eventId,
      date: formatStamp(date),
      subject: subject.trim(),
      body: body.trim(),
    });
    navigate(`/comms/${eventId}`);
  }

  function toggleCalendar(event) {
    event.preventDefault();
    event.stopPropagation();
    const input = whenRef.current;
    if (!input) return;

    if (pickerOpen) {
      input.blur();
      setPickerOpen(false);
      return;
    }

    input.focus({ preventScroll: true });
    input.scrollIntoView({ block: "start", behavior: "smooth" });
    try {
      if (typeof input.showPicker === "function") input.showPicker();
    } catch {
      // Some browsers only allow showPicker from a direct user gesture.
    }
    setPickerOpen(true);
  }

  return (
    <Screen
      backTo={`/comms/${eventId}`}
      cta={
        <PrimaryButton type="submit" form="new-comm">
          Send message
        </PrimaryButton>
      }
    >
      <h1 className="screen-title">Write message</h1>
      <form id="new-comm" className="stack new-comm" onSubmit={submit}>
        <label className="check schedule-check">
          <input type="checkbox" checked={schedule} onChange={(event) => setSchedule(event.target.checked)} />
          Schedule for later
        </label>
        {schedule ? (
          <div className="field schedule-when">
            <span className="field-label" id="send-at-label">
              Send at
            </span>
            <div className="schedule-when-control">
              <input
                ref={whenRef}
                className="text-input"
                type="datetime-local"
                value={when}
                aria-labelledby="send-at-label"
                onChange={(event) => {
                  setWhen(event.target.value);
                  setPickerOpen(false);
                }}
                onBlur={() => setPickerOpen(false)}
                onCancel={() => setPickerOpen(false)}
              />
              <button
                className="schedule-calendar-btn"
                type="button"
                aria-label={pickerOpen ? "Close calendar" : "Open calendar"}
                aria-expanded={pickerOpen}
                onMouseDown={(event) => event.preventDefault()}
                onClick={toggleCalendar}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <rect x="2.5" y="3.5" width="13" height="12" rx="1.5" stroke="#000" strokeWidth="1.2" />
                  <path d="M2.5 7h13M6 2v3M12 2v3" stroke="#000" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>
        ) : null}
        <label className="field">
          <span className="field-label">Subject</span>
          <input className="text-input" value={subject} onChange={(event) => setSubject(event.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">Message</span>
          <textarea className="area-input" value={body} onChange={(event) => setBody(event.target.value)} />
        </label>
        {error ? <p className="note">{error}</p> : null}
      </form>
    </Screen>
  );
}
