// ==================== QUICK CUSTOMISATION ====================
// Edit these values for the password gate and Memories scrapbook.
// Photo paths are relative to index.html. Leave a path empty to keep its illustration.
const QUICK_CUSTOMISATION = {
  recipientName: "Alex",
  password: "pink",
  passwordHint: "Hint: Your favourite colour...",
  greetingMessage: "Hope your Christmas is filled with happy moments, endless laughter, yummy treats and memories you'll cherish forever!",
  photos: [
    { photoPath: "assets/christmaspic1.jpeg", caption: "Our favourite memory" },
    { photoPath: "assets/christmaspic2.jpeg", caption: "A little bit of joy" },
    { photoPath: "assets/christmaspic3.jpeg", caption: "A memory to keep" }
  ],
  noteMessages: [
    "You make every Christmas special! ♡",
    "I'm so grateful to have you in my life. ♡",
    "Here's to more Christmases together! ♡"
  ],
  // Each recipient can choose a different track and volume here.
  music: {
    enabled: true,
    src: "assets/music/christmas-song.mp3",
    volume: 0.35
  }
};
// ================== END QUICK CUSTOMISATION ==================

const letterContent = window.LETTER_CUSTOMISATION || {
  recipientName: "[Recipient Name]",
  paragraphs: [],
  closingMessage: "With lots of love,",
  senderName: "[Sender Name]"
};

const byId = id => document.getElementById(id);
const passwordForm = byId("password-form");
const passwordInput = byId("password-input");
const passwordFeedback = byId("password-feedback");
const passwordHint = byId("password-hint");
const unlockScreen = byId("unlock");
const noPopupBackdrop = byId("no-popup-backdrop");
const noButton = byId("not-yet");
const popupConfirm = byId("popup-confirm");
const reactionBox = byId("cat-reaction");
const reactionFace = byId("cat-face");
const reactionMessage = byId("cat-message");
const letterPage = byId("letter-page");
const letterEnvelope = byId("letter-envelope");
const letterSheet = byId("letter-sheet");
const letterActions = byId("letter-actions");
const letterRecipient = byId("letter-recipient");
const letterOutput = byId("letter-content");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Persistent background music: one audio element stays alive while screens change.
const backgroundMusic = byId("background-music");
const musicToggle = byId("music-toggle");
const musicToggleLabel = musicToggle.querySelector(".music-toggle-label");
const musicSettings = QUICK_CUSTOMISATION.music || {};
let musicStarted = false;

function updateMusicButton(isPlaying) {
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicToggle.setAttribute(
    "aria-label",
    isPlaying ? "Pause background music" : "Play background music"
  );
  musicToggleLabel.textContent = isPlaying ? "Music on" : "Music off";
  musicToggle.classList.toggle("is-playing", isPlaying);
}

async function startBackgroundMusic() {
  if (!musicSettings.enabled || !musicSettings.src) return;

  if (!backgroundMusic.src) {
    backgroundMusic.src = musicSettings.src;
    backgroundMusic.volume = Math.min(1, Math.max(0, Number(musicSettings.volume ?? 0.35)));
  }

  musicToggle.hidden = false;

  try {
    await backgroundMusic.play();
    musicStarted = true;
    updateMusicButton(true);
  } catch (error) {
    // Some browsers may still block playback; the visible button lets the
    // visitor start it with a direct click.
    musicStarted = false;
    updateMusicButton(false);
  }
}

musicToggle.addEventListener("click", async () => {
  if (!backgroundMusic.src) {
    await startBackgroundMusic();
    return;
  }

  if (backgroundMusic.paused) {
    try {
      await backgroundMusic.play();
      musicStarted = true;
      updateMusicButton(true);
    } catch (error) {
      updateMusicButton(false);
    }
  } else {
    backgroundMusic.pause();
    musicStarted = false;
    updateMusicButton(false);
  }
});

backgroundMusic.addEventListener("ended", () => {
  // The audio element is configured to loop; this is a defensive UI update.
  updateMusicButton(!backgroundMusic.paused);
});

byId("welcome-name").textContent = QUICK_CUSTOMISATION.recipientName;
document.querySelectorAll("[data-name]").forEach(el => { el.textContent = QUICK_CUSTOMISATION.recipientName; });
document.querySelectorAll("[data-message]").forEach(el => { el.textContent = QUICK_CUSTOMISATION.greetingMessage; });
passwordHint.textContent = QUICK_CUSTOMISATION.passwordHint;

// Populate the existing three scrapbook photos and captions.
const scrapbookPhotos = Array.from(document.querySelectorAll(".photo-placeholder"));
QUICK_CUSTOMISATION.photos.forEach((photo, index) => {
  const slot = scrapbookPhotos[index];
  if (!slot) return;
  const caption = slot.closest(".polaroid")?.querySelector(".photo-caption");
  if (caption) caption.textContent = photo.caption;
  if (photo.photoPath) {
    const image = document.createElement("img");
    image.src = photo.photoPath;
    image.alt = photo.caption || "Personal memory";
    slot.replaceChildren(image);
  }
});
document.querySelectorAll(".note-copy").forEach((el, index) => {
  if (QUICK_CUSTOMISATION.noteMessages[index] !== undefined) el.textContent = QUICK_CUSTOMISATION.noteMessages[index];
});

let scrollTimer;
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => { screen.classList.toggle("active", screen.id === id); });
  document.body.classList.toggle("letter-open", id === "letter-page");
  document.body.classList.toggle("letter-soft-focus", id === "letter-page" && letterPage.classList.contains("is-reading"));
  document.body.dataset.screen = id;
  if (id === "welcome") {
    closeNoPopup();
    resetNoSequence();
    revealStarted = false;
  }
  window.clearTimeout(scrollTimer);
  if (reducedMotion.matches) window.scrollTo(0, 0);
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

// Unlock keeps its original trimmed, case-insensitive check, feedback and delay.
passwordForm.addEventListener("submit", event => {
  event.preventDefault();
  const enteredPassword = passwordInput.value.trim();
  if (enteredPassword.toLowerCase() !== QUICK_CUSTOMISATION.password.toLowerCase()) {
    passwordFeedback.textContent = "Oops, that's not quite it. Try again! ♡";
    passwordInput.value = "";
    passwordInput.focus();
    return;
  }
  passwordFeedback.textContent = "Yay! Your surprise is opening... ♡";
  // Start from the successful form interaction so browser autoplay policies allow it.
  startBackgroundMusic();
  passwordInput.disabled = true;
  passwordForm.querySelector("button").disabled = true;
  unlockScreen.classList.add("opening");
  window.setTimeout(() => {
    showScreen("welcome");
    unlockScreen.classList.remove("opening");
    passwordInput.disabled = false;
    passwordForm.querySelector("button").disabled = false;
    passwordInput.value = "";
    passwordFeedback.textContent = "";
  }, 1900);
});

// Existing five-message NO sequence; its reaction is placed separately in the modal.
const catReactions = [
  { face: "😿", message: "Aww... you don't wanna? 🥺" },
  { face: "😾", message: "Ud wanna haa?! 😾" },
  { face: "🙀", message: "WAIT... you're still saying no?!" },
  { face: "😼", message: "I'm judging you a little now..." },
  { face: "🥺", message: "Pwease? Just one little YES? ♡" }
];
let noClicks = 0;
let revealStarted = false;

function openNoPopup() {
  noPopupBackdrop.hidden = false;
  byId("popup-repeat-no").focus();
}
function closeNoPopup({ restoreFocus = false } = {}) {
  noPopupBackdrop.hidden = true;
  if (restoreFocus) noButton.focus();
}
function updateReaction() {
  const reaction = catReactions[Math.min(noClicks, catReactions.length - 1)];
  noClicks = Math.min(noClicks + 1, catReactions.length);
  reactionFace.textContent = reaction.face;
  reactionMessage.textContent = reaction.message;
  reactionBox.hidden = false;
  reactionBox.classList.remove("change");
  void reactionBox.offsetWidth;
  reactionBox.classList.add("change");
}
noButton.addEventListener("click", () => {
  updateReaction();
  openNoPopup();
});
byId("popup-repeat-no").addEventListener("click", updateReaction);
document.addEventListener("keydown", event => {
  if (noPopupBackdrop.hidden) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeNoPopup({ restoreFocus: true });
    return;
  }
  if (event.key !== "Tab") return;
  const focusable = Array.from(byId("no-popup").querySelectorAll("button:not([disabled]),[href],input:not([disabled]),[tabindex]:not([tabindex='-1'])"));
  if (!focusable.length) { event.preventDefault(); return; }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});

function resetNoSequence() {
  noClicks = 0;
  reactionBox.hidden = true;
  reactionFace.textContent = "😿";
  reactionMessage.textContent = "Aww... you don't wanna? 🥺";
}
function continueToReveal() {
  if (revealStarted) return;
  revealStarted = true;
  closeNoPopup();
  resetNoSequence();
  showScreen("reveal");
  window.setTimeout(() => { revealStarted = false; }, 800);
}
byId("yes-button").addEventListener("click", continueToReveal);
popupConfirm.addEventListener("click", continueToReveal);

// Ordinary screen navigation. Memories and photos persist when visiting the letter.
document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => {
  const target = button.dataset.go;
  if (target === "letter-page") { enterLetterPage(); return; }
  if (target === "reveal") continueToReveal();
  else showScreen(target);
}));

// Flip notes and emit the existing small heart effect.
function popHearts(button) {
  const rect = button.getBoundingClientRect();
  for (let i = 0; i < 4; i += 1) {
    const heart = document.createElement("span");
    heart.className = "heart-pop";
    heart.textContent = i % 2 ? "♡" : "♥";
    heart.style.left = `${rect.left + rect.width * (0.3 + Math.random() * 0.4)}px`;
    heart.style.top = `${rect.top + rect.height * 0.55}px`;
    heart.style.setProperty("--drift", `${Math.round(Math.random() * 54 - 27)}px`);
    document.body.appendChild(heart);
    window.setTimeout(() => heart.remove(), 900);
  }
}
document.querySelectorAll(".flip-note").forEach(note => {
  note.addEventListener("click", () => {
    const isOpen = note.classList.toggle("flipped");
    note.setAttribute("aria-pressed", String(isOpen));
    note.setAttribute("aria-label", isOpen ? "Close this note" : "Open this note");
    popHearts(note);
  });
});

// Session-only Memories previews. Revoke replaced object URLs to avoid leaks.
const photoPicker = byId("memory-photos");
const previewUrlBySlot = new WeakMap();
photoPicker.addEventListener("change", event => {
  const files = Array.from(event.target.files || []).filter(file => file.type.startsWith("image/")).slice(0, scrapbookPhotos.length);
  files.forEach((file, index) => {
    const slot = scrapbookPhotos[index];
    const oldUrl = previewUrlBySlot.get(slot);
    if (oldUrl) URL.revokeObjectURL(oldUrl);
    const imageUrl = URL.createObjectURL(file);
    previewUrlBySlot.set(slot, imageUrl);
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = file.name || "Personal memory";
    slot.replaceChildren(image);
  });
});

// Letter rendering uses textContent only. No custom text is interpreted as HTML.
let letterTimers = new Set();
let letterRun = 0;
let letterState = "closed";
let envelopeTapTimer = 0;
let envelopeLastTap = 0;
let envelopePointerHandledAt = 0;
function clearLetterTimers() {
  letterTimers.forEach(timer => window.clearTimeout(timer));
  letterTimers.clear();
}
function laterLetter(fn, delay) {
  const timer = window.setTimeout(() => { letterTimers.delete(timer); fn(); }, delay);
  letterTimers.add(timer);
  return timer;
}
function makeLetterNodes() {
  const paragraphs = Array.isArray(letterContent.paragraphs) ? letterContent.paragraphs : [];
  const parts = [
    ...paragraphs.map(text => ({ text: String(text), className: "" })),
    { text: "Merry Christmas!", className: "letter-merry" },
    { text: letterContent.closingMessage || "With lots of love,", className: "" },
    { text: `${letterContent.senderName || "[Sender Name]"} ♡`, className: "letter-signature" }
  ];
  letterRecipient.textContent = `Dear ${letterContent.recipientName || "[Recipient Name]"},`;
  letterOutput.replaceChildren();
  return parts.map(part => {
    const node = document.createElement("p");
    if (part.className) node.className = part.className;
    letterOutput.appendChild(node);
    return { node, text: part.text };
  });
}
function setLetterComplete() {
  window.clearTimeout(envelopeTapTimer);
  envelopeTapTimer = 0;
  envelopeLastTap = 0;
  letterRun += 1;
  letterState = "completed";
  clearLetterTimers();
  makeLetterNodes().forEach(({ node, text }) => { node.textContent = text; });
  letterPage.classList.remove("is-opening", "is-rising");
  letterPage.classList.add("is-reading", "is-complete");
  document.body.classList.add("letter-soft-focus");
  letterSheet.hidden = false;
  letterActions.hidden = false;
  byId("read-again").disabled = false;
  sessionStorage.setItem("cw3-letter-complete", "true");
}
function typeLetter() {
  const run = ++letterRun;
  letterState = "typing";
  clearLetterTimers();
  const nodes = makeLetterNodes();
  letterSheet.hidden = false;
  letterActions.hidden = false;
  byId("read-again").disabled = true;
  sessionStorage.setItem("cw3-letter-complete", "true");
  let partIndex = 0;
  const typePart = () => {
    if (run !== letterRun) return;
    if (partIndex >= nodes.length) {
      letterState = "completed";
      byId("read-again").disabled = false;
      letterPage.classList.add("is-complete");
      document.body.classList.add("letter-soft-focus");
      return;
    }
    const { node, text } = nodes[partIndex];
    let charIndex = 0;
    const typeChar = () => {
      if (run !== letterRun) return;
      if (charIndex >= text.length) {
        partIndex += 1;
        const pause = partIndex === nodes.length ? 0 : 220;
        laterLetter(typePart, pause);
        return;
      }
      const char = text.charAt(charIndex++);
      node.textContent += char;
      const punctuation = /[.!?,;:]/.test(char) ? 74 : 0;
      laterLetter(typeChar, 14 + Math.round(Math.random() * 11) + punctuation);
    };
    typeChar();
  };
  typePart();
}
function startEnvelopeOpening() {
  if (reducedMotion.matches) { setLetterComplete(); return; }
  if (letterState !== "closed") return;
  letterState = "opening";
  letterRun += 1;
  clearLetterTimers();
  letterSheet.hidden = true;
  letterActions.hidden = true;
  letterPage.classList.remove("is-reading", "is-complete", "is-rising");
  document.body.classList.remove("letter-soft-focus");
  void letterPage.offsetWidth;
  letterPage.classList.add("is-opening");
  laterLetter(() => {
    letterSheet.hidden = false;
    letterState = "letter-emerging";
    letterPage.classList.add("is-rising");
  }, 720);
  // The parchment entrance runs for 1.78s after is-rising is added at 720ms.
  // Switch to the reading state only after the entrance has finished, then
  // begin typing shortly afterwards so the two motions never compete.
  laterLetter(() => {
    letterPage.classList.add("is-reading");
    document.body.classList.add("letter-soft-focus");
  }, 2500);
  laterLetter(typeLetter, 2780);
}
function enterLetterPage() {
  window.clearTimeout(envelopeTapTimer);
  envelopeTapTimer = 0;
  envelopeLastTap = 0;
  envelopePointerHandledAt = 0;
  letterState = "closed";
  letterRun += 1;
  clearLetterTimers();
  letterPage.classList.remove("is-opening", "is-rising", "is-reading", "is-complete");
  document.body.classList.remove("letter-soft-focus");
  letterSheet.hidden = true;
  letterActions.hidden = true;
  sessionStorage.setItem("cw3-letter-reading", "true");
  sessionStorage.removeItem("cw3-letter-complete");
  showScreen("letter-page");
  if (reducedMotion.matches) setLetterComplete();
  else letterEnvelope.focus({ preventScroll: true });
}
function activateEnvelope() {
  const now = performance.now();
  if (letterState === "completed" || letterPage.classList.contains("is-complete")) return;
  if (envelopeLastTap && now - envelopeLastTap <= 340) {
    window.clearTimeout(envelopeTapTimer);
    envelopeTapTimer = 0;
    envelopeLastTap = 0;
    setLetterComplete();
    return;
  }
  if (letterState !== "closed") return;
  envelopeLastTap = now;
  envelopeTapTimer = window.setTimeout(() => {
    envelopeTapTimer = 0;
    envelopeLastTap = 0;
  }, 340);
  startEnvelopeOpening();
}
letterEnvelope.addEventListener("pointerup", event => {
  if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
  envelopePointerHandledAt = performance.now();
  activateEnvelope();
});
letterEnvelope.addEventListener("click", event => {
  // Pointer input is handled on pointerup; ignore its synthesized click. Keep
  // click activation for keyboard and assistive technology (detail === 0).
  if (event.detail > 0 && performance.now() - envelopePointerHandledAt < 800) return;
  activateEnvelope();
});
byId("read-again").addEventListener("click", () => { if (reducedMotion.matches) setLetterComplete(); else typeLetter(); });
byId("return-to-memories").addEventListener("click", () => {
  document.querySelectorAll(".flip-note.flipped").forEach(note => {
    note.classList.remove("flipped");
    note.setAttribute("aria-pressed", "false");
    note.setAttribute("aria-label", "Open this note");
  });
  sessionStorage.removeItem("cw3-letter-reading");
  showScreen("memories");
  byId("memories-title").setAttribute("tabindex", "-1");
  byId("memories-title").focus({ preventScroll: true });
});

// Refreshing while the letter is open restores the finished reading state.
if (sessionStorage.getItem("cw3-letter-reading") === "true" && sessionStorage.getItem("cw3-letter-complete") === "true") {
  showScreen("letter-page");
  setLetterComplete();
} else {
  sessionStorage.removeItem("cw3-letter-reading");
  sessionStorage.removeItem("cw3-letter-complete");
}

// Desktop-only subtle cursor trails; Memories retains its heart effect.
const cursorLayer = byId("cursor-layer");
const desktopPointer = window.matchMedia("(min-width: 761px) and (pointer: fine)");
let lastTrailAt = 0;
window.addEventListener("pointermove", event => {
  if (reducedMotion.matches || !desktopPointer.matches || event.pointerType === "touch") return;
  if (event.target.closest("input,textarea,[contenteditable='true'],button")) return;
  const activeScreen = document.querySelector(".screen.active");
  if (!activeScreen || !cursorLayer || activeScreen.id === "letter-page") return;
  const now = performance.now();
  if (now - lastTrailAt < 32) return;
  lastTrailAt = now;
  const isMemories = activeScreen.id === "memories";
  const symbols = isMemories ? ["♡", "♥", "♡", "✧"] : ["❄", "✦", "✧", "❅"];
  const particle = document.createElement("span");
  particle.className = `cursor-particle ${isMemories ? "heart" : Math.random() > 0.42 ? "sparkle" : "snow"}`;
  particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
  particle.style.left = `${event.clientX}px`;
  particle.style.top = `${event.clientY}px`;
  particle.style.setProperty("--drift", `${Math.round(Math.random() * 42 - 21)}px`);
  cursorLayer.appendChild(particle);
  window.setTimeout(() => particle.remove(), 1050);
});
