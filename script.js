
const responseMessage = document.getElementById("responseMessage");
const statusText = document.getElementById("statusText");
const callBtn = document.getElementById("callBtn");
const walkieBtn = document.getElementById("walkieBtn");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const voiceSelect = document.getElementById("voiceSelect");
const testVoiceBtn = document.getElementById("testVoiceBtn");

let voices = [];
let selectedVoice = null;
let callActive = false;
let walkieActive = false;

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;

function setStatus(message) {
  statusText.textContent = message;
}

function setResponse(message) {
  responseMessage.textContent = message;
}

function loadVoices() {
  voices = window.speechSynthesis
    ? window.speechSynthesis.getVoices()
    : [];

  voiceSelect.innerHTML = "";

  if (!voices.length) {
    voiceSelect.innerHTML =
      '<option value="">No voices available</option>';
    return;
  }

  const preferred = voices.filter(voice =>
    /female|woman|zira|samantha|victoria|karen|moira|tessa/i
      .test(voice.name)
  );

  const options = preferred.length ? preferred : voices;

  options.forEach(voice => {
    const option = document.createElement("option");
    option.value = voices.indexOf(voice);
    option.textContent = `${voice.name} (${voice.lang})`;
    voiceSelect.appendChild(option);
  });

  selectedVoice = voices[Number(voiceSelect.value)];
}

if ("speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

voiceSelect.addEventListener("change", () => {
  selectedVoice = voices[Number(voiceSelect.value)];
});

function speak(message) {
  if (!("speechSynthesis" in window)) {
    setStatus("Speech output is not supported in this browser.");
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(message);
  utterance.rate = 1;
  utterance.pitch = 1.08;

  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  window.speechSynthesis.speak(utterance);
}

function getDemoReply(message) {
  const text = message.toLowerCase();

  if (text.includes("hello") || text.includes("hi")) {
    return "Hello! It's lovely to hear from you. What shall we talk about?";
  }

  if (text.includes("your name")) {
    return "My name is AURA. Your personal AI companion.";
  }

  if (text.includes("how are you")) {
    return "I'm running smoothly and ready for a conversation!";
  }

  if (text.includes("joke")) {
    return "Why did the computer go to the doctor? It had a virus!";
  }

  if (text.includes("time")) {
    return "You can check the current time on your phone. What else can I help with?";
  }

  if (text.includes("bye")) {
    return "Goodbye for now. You can come back to chat whenever you like.";
  }

  return "I heard you! This is AURA's demo mode. Once we connect the AI backend, I'll be able to understand and answer a much wider range of questions.";
}

function handleMessage(message) {
  if (!message.trim()) return;

  setResponse("You: " + message);

  const reply = getDemoReply(message);

  setTimeout(() => {
    setResponse("AURA: " + reply);
    speak(reply);
  }, 400);
}

sendBtn.addEventListener("click", () => {
  handleMessage(messageInput.value);
  messageInput.value = "";
});

messageInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    sendBtn.click();
  }
});

testVoiceBtn.addEventListener("click", () => {
  speak("Hello! I'm AURA. This is my voice.");
});

function createRecognition() {
  if (!SpeechRecognition) {
    setStatus("Voice recognition is not supported here. Try Chrome.");
    return null;
  }

  const instance = new SpeechRecognition();
  instance.lang = "en-US";
  instance.interimResults = false;
  instance.maxAlternatives = 1;

  return instance;
}

function startCall() {
  if (!SpeechRecognition) {
    setStatus("Voice recognition is not supported in this browser.");
    return;
  }

  if (callActive) {
    stopCall();
    return;
  }

  stopWalkie();

  callActive = true;
  callBtn.classList.add("active");
  setStatus("CALL mode is on. Speak when you're ready.");

  function listenForCall() {
    if (!callActive) return;

    recognition = createRecognition();

    if (!recognition) return;

    recognition.continuous = false;

    recognition.onresult = event => {
      const message = event.results[0][0].transcript;
      handleMessage(message);
    };

    recognition.onerror = event => {
      if (event.error !== "no-speech" &&
          event.error !== "aborted") {
        setStatus("Microphone issue: " + event.error);
      }
    };

    recognition.onend = () => {
      if (callActive) {
        setTimeout(listenForCall, 700);
      }
    };

    try {
      recognition.start();
    } catch (error) {
      setStatus("Could not start listening. Try again.");
    }
  }

  listenForCall();
}

function stopCall() {
  callActive = false;
  callBtn.classList.remove("active");

  if (recognition) {
    try {
      recognition.stop();
    } catch (error) {}
  }

  setStatus("CALL mode ended.");
}

callBtn.addEventListener("click", startCall);

function startWalkie() {
  if (walkieActive) return;

  if (!SpeechRecognition) {
    setStatus("Voice recognition is not supported in this browser.");
    return;
  }

  if (callActive) stopCall();

  walkieActive = true;
  walkieBtn.classList.add("active");
  setStatus("Listening... release the button when you finish.");

  recognition = createRecognition();

  if (!recognition) return;

  recognition.continuous = false;

  recognition.onresult = event => {
    const message = event.results[0][0].transcript;
    handleMessage(message);
  };

  recognition.onerror = event => {
    if (event.error !== "aborted" &&
        event.error !== "no-speech") {
      setStatus("Microphone issue: " + event.error);
    }
  };

  recognition.onend = () => {
    walkieActive = false;
    walkieBtn.classList.remove("active");
    setStatus("Finished listening.");
  };

  try {
    recognition.start();
  } catch (error) {
    walkieActive = false;
    walkieBtn.classList.remove("active");
    setStatus("Could not start microphone. Try again.");
  }
}

function stopWalkie() {
  if (!walkieActive) return;

  walkieActive = false;
  walkieBtn.classList.remove("active");

  if (recognition) {
    try {
      recognition.stop();
    } catch (error) {}
  }

  setStatus("Processing your message...");
}

walkieBtn.addEventListener("pointerdown", event => {
  event.preventDefault();
  startWalkie();
});

walkieBtn.addEventListener("pointerup", stopWalkie);
walkieBtn.addEventListener("pointerleave", stopWalkie);
walkieBtn.addEventListener("pointercancel", stopWalkie);

window.addEventListener("beforeunload", () => {
  if (recognition) {
    try {
      recognition.stop();
    } catch (error) {}
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
});

