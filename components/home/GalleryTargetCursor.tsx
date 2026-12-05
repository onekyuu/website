"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

import styles from "./GalleryTargetCursor.module.css";

export default function GalleryTargetCursor() {
  const cursorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const card = cursor?.parentElement;
    const photo = card?.querySelector<HTMLButtonElement>("[data-gallery-photo]");
    if (!cursor || !card || !photo) return;

    const media = gsap.matchMedia();
    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      let clientX = 0;
      let clientY = 0;

      const update = () => {
        // Convert viewport coordinates back to the sticky card's scaled coordinate space.
        const rect = card.getBoundingClientRect();
        const x = (clientX - rect.left) * card.offsetWidth / rect.width;
        const y = (clientY - rect.top) * card.offsetHeight / rect.height;
        cursor.style.setProperty("--pointer-x", x + "px");
        cursor.style.setProperty("--pointer-y", y + "px");
        if (photo.matches(":hover")) {
          cursor.style.setProperty("--frame-x", photo.offsetLeft + photo.offsetWidth / 2 + "px");
          cursor.style.setProperty("--frame-y", photo.offsetTop + photo.offsetHeight / 2 + "px");
          cursor.style.setProperty("--frame-w", Math.max(0, photo.offsetWidth - 24) + "px");
          cursor.style.setProperty("--frame-h", Math.max(0, photo.offsetHeight - 24) + "px");
        }
      };
      const hide = () => {
        delete card.dataset.galleryCursor;
        gsap.ticker.remove(update);
      };
      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return hide();
        clientX = event.clientX;
        clientY = event.clientY;
        if (card.dataset.galleryCursor === undefined) {
          update();
          // Establish the small frame at the entry point before it expands to the photo.
          cursor.getBoundingClientRect();
          card.dataset.galleryCursor = "";
          gsap.ticker.add(update);
        }
      };
      card.addEventListener("pointerenter", move);
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", hide);
      window.addEventListener("blur", hide);
      return () => {
        hide();
        card.removeEventListener("pointerenter", move);
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", hide);
        window.removeEventListener("blur", hide);
      };
    });
    return () => media.revert();
  }, []);

  return (
    <span ref={cursorRef} className={styles.cursor} aria-hidden="true">
      <span className={styles.frame}>
        <i className="left-0 top-0 border-l-2 border-t-2" />
        <i className="right-0 top-0 border-r-2 border-t-2" />
        <i className="bottom-0 right-0 border-b-2 border-r-2" />
        <i className="bottom-0 left-0 border-b-2 border-l-2" />
      </span>
    </span>
  );
}
