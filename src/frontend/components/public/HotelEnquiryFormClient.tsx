"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export default function HotelEnquiryFormClient({
  hotelId,
  hotelName,
  roomNames = [],
}: {
  hotelId: string;
  hotelName: string;
  roomNames?: string[];
}) {
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [roomCategory, setRoomCategory] = useState(roomNames[0] || "Standard / Best Available");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/hotel-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId,
          customerName,
          email,
          phone,
          checkIn,
          checkOut,
          adults,
          children,
          rooms,
          roomCategory,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to submit enquiry. Please check your details.");
        return;
      }
      setReference(data.enquiry?.reference || "SUBMITTED");
    } catch {
      setError("Network error while sending enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (reference) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#0f5c52]" />
        <h3 className="mt-3 font-heading text-lg font-bold text-[#0f1c2e]">
          Enquiry Received
        </h3>
        <p className="mt-1 text-sm text-slate-700">
          Reference: <strong className="font-mono text-[#0f5c52]">{reference}</strong>
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          Our team will check live room availability and seasonal rates for{" "}
          <strong>{hotelName}</strong> and reply to {email} with a confirmed quote.
        </p>
        <button
          type="button"
          onClick={() => setReference(null)}
          className="mt-4 text-xs font-bold text-[#0f5c52] hover:underline cursor-pointer"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
    >
      <div>
        <h3 className="font-heading text-lg font-bold text-[#0f1c2e]">
          Request a Quote
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Check live availability and Go Nepal tour package rates for {hotelName}.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-bold text-slate-700">Full Name *</label>
        <input
          required
          type="text"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="Your full name"
          className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-slate-700">Email *</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Phone / WhatsApp</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+977 ..."
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-700">Check-in</label>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Check-out</label>
          <input
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-700">Adults</label>
          <input
            type="number"
            min={1}
            max={30}
            value={adults}
            onChange={(e) => setAdults(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Children</label>
          <input
            type="number"
            min={0}
            max={20}
            value={children}
            onChange={(e) => setChildren(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Rooms</label>
          <input
            type="number"
            min={1}
            max={20}
            value={rooms}
            onChange={(e) => setRooms(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700">Preferred Room Type</label>
        <input
          type="text"
          value={roomCategory}
          onChange={(e) => setRoomCategory(e.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700">Notes or Tour Combination</label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us if you need transfers, meals, or want to combine this stay with a trek/tour."
          className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-[#0f1c2e] focus:border-[#0f5c52] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f5c52] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0b4740] disabled:opacity-60 cursor-pointer"
      >
        <Send className="h-4 w-4" />
        {submitting ? "Sending Enquiry..." : "Check Availability & Request Quote"}
      </button>
    </form>
  );
}
