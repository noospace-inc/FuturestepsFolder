"use client";

import { useEffect, useState } from "react";
import { EnquiryDrawer, SiteFooter, SiteHeader } from "@/components/site-shell";

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [prefillCollege, setPrefillCollege] = useState("");
  const [prefillCourse, setPrefillCourse] = useState("");
  const [downloadPdfOnSuccess, setDownloadPdfOnSuccess] = useState(false);
  useEffect(() => {
    const openWithCollege = (event: Event) => {
      const detail = (event as CustomEvent<{ collegeName?: string; course?: string; downloadPdf?: boolean }>).detail;
      setPrefillCollege(detail?.collegeName ?? "");
      setPrefillCourse(detail?.course ?? "");
      setDownloadPdfOnSuccess(Boolean(detail?.downloadPdf));
      setEnquiryOpen(true);
    };
    window.addEventListener("futurestep-open-enquiry", openWithCollege);
    return () => window.removeEventListener("futurestep-open-enquiry", openWithCollege);
  }, []);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const observed = new WeakSet<HTMLElement>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -36px 0px" });
    const observeSection = (section: HTMLElement) => {
      if (!section.closest("#main-content") || observed.has(section)) return;
      observed.add(section);
      observer.observe(section);
    };
    const observeSections = (root: ParentNode) => {
      root.querySelectorAll<HTMLElement>("section, article").forEach((section) => {
        observeSection(section);
      });
    };
    const frame = requestAnimationFrame(() => {
      observeSections(document);
      document.documentElement.classList.add("motion-ready");
    });
    const mutations = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
      if (!(node instanceof HTMLElement)) return;
      if (node.matches("section, article")) observeSection(node);
      observeSections(node);
    })));
    mutations.observe(document.querySelector("#main-content") ?? document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mutations.disconnect();
      document.documentElement.classList.remove("motion-ready");
    };
  }, []);
  useEffect(() => {
    if (typeof window === "undefined" || !("AudioContext" in window)) return;
    let audioContext: AudioContext | null = null;

    const playTone = (frequencies: number[], spacing = 0.055, duration = 0.12) => {
      try {
        audioContext ??= new AudioContext();
        if (audioContext.state === "suspended") void audioContext.resume();
        const startAt = audioContext.currentTime;
        frequencies.forEach((frequency, index) => {
          const start = startAt + index * spacing;
          const oscillator = audioContext!.createOscillator();
          const volume = audioContext!.createGain();
          oscillator.type = "sine";
          oscillator.frequency.setValueAtTime(frequency, start);
          volume.gain.setValueAtTime(0.0001, start);
          volume.gain.exponentialRampToValueAtTime(0.025, start + 0.008);
          volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
          oscillator.connect(volume);
          volume.connect(audioContext!.destination);
          oscillator.start(start);
          oscillator.stop(start + duration);
        });
      } catch {
        // Keep the control usable if the browser blocks or lacks audio output.
      }
    };

    const handleClick = (event: MouseEvent) => {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>("button:not(:disabled), a.button, a.text-link, [role='button']");
      if (!control || control.getAttribute("aria-disabled") === "true") return;

      if (control.matches("[aria-label*='close' i], .drawer-close")) playTone([440, 330], 0.045, 0.1);
      else if (control.matches("[type='submit']")) playTone([587, 740, 880], 0.06, 0.14);
      else if (control.hasAttribute("aria-expanded")) {
        playTone(control.getAttribute("aria-expanded") === "true" ? [784, 587] : [523, 784], 0.055, 0.1);
      } else if (control.closest(".hero-controls, .testimonial-controls")) playTone([698], 0, 0.085);
      else if (control.matches(".button, a.button")) playTone([523, 784], 0.06, 0.12);
      else playTone([659], 0, 0.08);
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (audioContext && audioContext.state !== "closed") void audioContext.close();
    };
  }, []);
  const openEnquiry = () => { setPrefillCollege(""); setPrefillCourse(""); setDownloadPdfOnSuccess(false); setEnquiryOpen(true); };
  return <><a className="skip-link" href="#main-content">Skip to content</a><SiteHeader onEnquire={openEnquiry} /><main id="main-content">{children}</main><SiteFooter /><EnquiryDrawer open={enquiryOpen} prefillCollege={prefillCollege} prefillCourse={prefillCourse} downloadPdfOnSuccess={downloadPdfOnSuccess} onClose={() => setEnquiryOpen(false)} onOpen={openEnquiry} /></>;
}
