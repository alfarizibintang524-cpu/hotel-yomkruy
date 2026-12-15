"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export function ScrollReveal({ children, className }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    container.classList.add("reveal-ready");
    const cards = container.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      cards.forEach((card) => card.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -20px 0px" });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return <div ref={containerRef} className={className}>{children}</div>;
}

export function CountUp({ value }) {
  const countRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || value <= 0) return undefined;
    let frameId;
    const duration = 550;
    const startTime = performance.now();
    const counter = countRef.current;
    if (!counter) return undefined;

    function update(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      counter.textContent = String(Math.floor(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frameId = window.requestAnimationFrame(update);
    }

    counter.textContent = "0";
    frameId = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(frameId);
  }, [value]);

  return <strong ref={countRef} className="stat-value">{value}</strong>;
}

export function BookingRoomPicker({ rooms }) {
  const [selectedId, setSelectedId] = useState("");
  const room = rooms.find((item) => String(item.id) === selectedId);

  return (
    <div className="field field-full booking-room-picker">
      <label htmlFor="kamar_id">Kamar tersedia</label>
      <select id="kamar_id" name="kamar_id" required value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
        <option value="" disabled>Pilih kamar</option>
        {rooms.map((item) => (
          <option key={item.id} value={item.id}>
            {item.nomor_kamar} · {item.tipe} · {new Intl.NumberFormat("id-ID", {
              style: "currency",
              currency: "IDR",
              maximumFractionDigits: 0,
            }).format(Number(item.harga) || 0)} / malam
          </option>
        ))}
      </select>
      {room ? (
        <div className="booking-room-preview">
          <Image src={room.foto} alt={`Foto kamar ${room.tipe}`} width={220} height={150} />
          <div><strong>Kamar {room.nomor_kamar} · {room.tipe}</strong><span>{new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
          }).format(Number(room.harga) || 0)} / malam</span></div>
        </div>
      ) : <p className="muted booking-preview-hint">Pratinjau foto kamar akan tampil setelah kamar dipilih.</p>}
    </div>
  );
}
