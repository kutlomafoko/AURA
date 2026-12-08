
const panel = document.getElementById("experiencePanel");
const panelTitle = document.getElementById("panelTitle");
const panelContent = document.getElementById("panelContent");
const closePanel = document.getElementById("closePanel");
const voiceBtn = document.getElementById("voiceBtn");

let voiceEnabled = false;
let currentAudio = null;
let quizScore = 0;
let quizIndex = 0;
let memoryCards = [];
let flippedCards = [];
let matchedCards = [];
let memoryLocked = false;

const quizQuestions = [
  {
    q: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Mercury"],
    answer: "Mars"
  },
  {
    q: "What is the largest ocean on Earth?",
    options: ["Atlantic", "Indian", "Pacific", "Arctic"],
    answer: "Pacific"
  },
  {
    q: "Which animal is the largest living animal?",
    options: ["Elephant", "Blue whale", "Giraffe", "Shark"],
    answer: "Blue whale"
  },
  {
    q: "What does HTML stand for?",
    options: [
      "HyperText Markup Language",
      "HighText Machine Language",
      "Home Tool Markup Language",
      "Hyper Transfer Main Link"
    ],
    answer: "HyperText Markup Language"
  },
  {
    q: "How many sides does a hexagon have?",
    options: ["Five", "Six", "Seven", "Eight"],
    answer: "Six"
  }
];

const facts = [
  "Octopuses have three hearts.",
  "A day on Venus is longer than its year.",
  "Honey can remain preserved for a very long time when stored properly.",
  "The human brain contains billions of nerve cells.",
  "Some stars are so large that millions of Earths could fit inside them.",
  "Butterflies taste using sensors on their feet.",
  "Lightning is hotter than the surface of the Sun.",
  "Sharks have existed for hundreds of millions of years.",
  "A group of flamingos is called a flamboyance.",
  "The Moon is slowly moving away from Earth."
];

const challenges = [
  "Learn one new word today and use it in a sentence.",
  "Draw a futuristic city in your imagination.",
  "Write down three things you would like to create.",
  "Solve a puzzle without looking at the answer.",
  "Discover one new fact about space.",
  "Create a new colour palette for a website.",
  "Write a short story using five random words.",
  "Learn a new keyboard shortcut.",
  "Organise one small part of your workspace.",
  "Design an imaginary robot."
];

const riddles = [
  {
    q: "What has keys but cannot open locks?",
    a: "A piano."
  },
  {
    q: "What gets wetter the more it dries?",
    a: "A towel."
  },
  {
    q: "What has a face and two hands but no arms or legs?",
    a: "A clock."
  }
];
function speak(message) {
  if (!voiceEnabled || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(message);
  utterance.rate = 0.95;
  utterance.pitch = 1.15;
  utterance.volume = 1;

  const voices = window.speechSynthesis.getVoices();

  const femaleVoice = voices.find(v =>
    /female|samantha|zira|victoria|karen|moira/i.test(v.name)
  );

  if (femaleVoice) utterance.voice = femaleVoice;

  const character = document.getElementById("auraCharacter");

  utterance.onstart = () => character?.classList.add("talking");
  utterance.onend = () => character?.classList.remove("talking");
  utterance.onerror = () => character?.classList.remove("talking");

  window.speechSynthesis.speak(utterance);
}

voiceBtn.addEventListener("click", () => {
  voiceEnabled = !voiceEnabled;
  voiceBtn.textContent = voiceEnabled ? "VOICE ON" : "VOICE OFF";

  if (voiceEnabled) {
    const greeting = document.getElementById("greetingText").textContent;
    speak(greeting);
  } else if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    document.getElementById("auraCharacter")
      ?.classList.remove("talking");
  }
});



function openPanel(title, content) {
  panelTitle.textContent = title;
  panelContent.innerHTML = content;
  panel.hidden = false;
  panel.scrollIntoView({ behavior: "smooth", block: "start" });
  speak(title + " is ready.");
}

closePanel.addEventListener("click", () => {
  panel.hidden = true;

  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
});

document.querySelectorAll(".feature-card").forEach(button => {
  button.addEventListener("click", () => {
    const type = button.dataset.panel;
    openFeature(type);
  });
});

function openFeature(type) {
  if (type === "music") showMusic();
  if (type === "games") showGames();
  if (type === "facts") showFacts();
  if (type === "visuals") showVisuals();
  if (type === "challenges") showChallenges();
  if (type === "memory") startMemoryGame();
}

// MUSIC STUDIO

function showMusic() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }

  openPanel("Music Studio", `
    <p class="intro">Choose an audio file from your device and let AURA bring the music to life.</p>

    <div class="music-bars" id="musicBars">
      ${Array.from({length: 35}, () => "<span></span>").join("")}
    </div>

    <input type="file" id="musicFile" accept="audio/*">

    <div class="game-result" id="musicStatus">
      No music selected yet.
    </div>

    <button class="action-button" id="playMusic">PLAY</button>
    <button class="action-button" id="pauseMusic">PAUSE</button>
    <button class="action-button" id="stopMusic">STOP</button>
  `);

  const fileInput = document.getElementById("musicFile");
  const bars = document.getElementById("musicBars");
  const status = document.getElementById("musicStatus");

  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    if (currentAudio) {
      currentAudio.pause();
    }

    currentAudio = new Audio(URL.createObjectURL(file));
    currentAudio.addEventListener("ended", () => {
      bars.classList.add("paused");
      status.textContent = "Music finished.";
    });

    status.textContent = "Selected: " + file.name;
  });

  document.getElementById("playMusic").onclick = async () => {
    if (!currentAudio) {
      status.textContent = "Choose a music file first.";
      return;
    }

    try {
      await currentAudio.play();
      bars.classList.remove("paused");
      status.textContent = "Now playing: " + fileInput.files[0].name;
    } catch (error) {
      status.textContent = "Unable to play this audio file.";
    }
  };

  document.getElementById("pauseMusic").onclick = () => {
    if (currentAudio) currentAudio.pause();
    bars.classList.add("paused");
    status.textContent = "Music paused.";
  };

  document.getElementById("stopMusic").onclick = () => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    bars.classList.add("paused");
    status.textContent = "Music stopped.";
  };
}

// GAME CENTRE

function showGames() {
  quizScore = 0;
  quizIndex = 0;

  openPanel("Game Centre", `
    <p class="intro">Welcome to AURA's trivia challenge.</p>
    <h3 id="quizCounter">Question 1</h3>
    <h3 class="game-question" id="quizQuestion"></h3>
    <div class="game-options" id="quizOptions"></div>
    <p class="game-result" id="quizResult"></p>
    <button class="action-button" id="nextQuestion" hidden> NEXT QUESTION </button>
    <button class="action-button" id="restartQuiz">RESTART QUIZ</button>
  `);

  document.getElementById("restartQuiz").onclick = showGames;
  document.getElementById("nextQuestion").onclick = nextQuizQuestion;

  renderQuizQuestion();
}

function renderQuizQuestion() {
  if (quizIndex >= quizQuestions.length) {
    document.getElementById("quizCounter").textContent = "Quiz complete!";
    document.getElementById("quizQuestion").textContent =
      `You scored ${quizScore} out of ${quizQuestions.length}.`;

    document.getElementById("quizOptions").innerHTML = "";
    document.getElementById("quizResult").textContent =
      "Well done for playing!";

    document.getElementById("nextQuestion").hidden = true;
    return;
  }

  const question = quizQuestions[quizIndex];

  document.getElementById("quizCounter").textContent =
    `Question ${quizIndex + 1} of ${quizQuestions.length}`;

  document.getElementById("quizQuestion").textContent = question.q;

  document.getElementById("quizResult").textContent = "";
  document.getElementById("nextQuestion").hidden = true;

  const options = document.getElementById("quizOptions");
  options.innerHTML = "";

  question.options.forEach(option => {
    const button = document.createElement("button");
    button.className = "game-option";
    button.textContent = option;

    button.onclick = () => {
      if (options.dataset.answered) return;
      options.dataset.answered = "true";

      if (option === question.answer) {
        quizScore++;
        document.getElementById("quizResult").textContent =
          "Correct! Excellent work.";
        speak("Correct! Excellent work.");
      } else {
        document.getElementById("quizResult").textContent =
          "Not quite. The answer is " + question.answer + ".";
        speak("The correct answer is " + question.answer);
      }

      document.getElementById("nextQuestion").hidden = false;
    };

    options.appendChild(button);
  });

  delete options.dataset.answered;
}

function nextQuizQuestion() {
  quizIndex++;
  renderQuizQuestion();
}

// FUN FACTS AND RIDDLES

function showFacts() {
  const fact = facts[Math.floor(Math.random() * facts.length)];
  const riddle = riddles[Math.floor(Math.random() * riddles.length)];

  openPanel("Fun Facts & Riddles", `
    <p class="eyebrow">DID YOU KNOW?</p>
    <div class="fact-card" id="factText">${fact}</div>

    <button class="action-button" id="newFact">ANOTHER FACT</button>

    <div style="margin-top:30px">
      <p class="eyebrow">AURA'S RIDDLE</p>
      <div class="fact-card">
        ${riddle.q}
      </div>
      <button class="action-button" id="revealRiddle">REVEAL ANSWER</button>
      <p class="game-result" id="riddleAnswer"></p>
      <button class="action-button" id="newRiddle">NEW RIDDLE</button>
    </div>
  `);

  document.getElementById("newFact").onclick = () => {
    const nextFact = facts[Math.floor(Math.random() * facts.length)];
    document.getElementById("factText").textContent = nextFact;
    speak(nextFact);
  };

  document.getElementById("revealRiddle").onclick = () => {
    document.getElementById("riddleAnswer").textContent = riddle.a;
    speak(riddle.a);
  };

  document.getElementById("newRiddle").onclick = showFacts;
}

// VISUAL UNIVERSE

function showVisuals() {
  openPanel("Visual Universe", `
    <p class="intro">Change the atmosphere of your AURA universe.</p>

    <div class="visual-stage">
      <div class="visual-orb"></div>
    </div>

    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px">
      <button class="action-button" id="purpleTheme">PURPLE</button>
      <button class="action-button" id="blueTheme">CYAN BLUE</button>
      <button class="action-button" id="pinkTheme">PINK</button>
      <button class="action-button" id="defaultTheme">RESET</button>
    </div>
  `);

  document.getElementById("purpleTheme").onclick = () => {
    document.body.className = "";
  };

  document.getElementById("blueTheme").onclick = () => {
    document.body.className = "cyan-theme";
  };

  document.getElementById("pinkTheme").onclick = () => {
    document.body.className = "pink-theme";
  };

  document.getElementById("defaultTheme").onclick = () => {
    document.body.className = "";
  };
}

// RANDOM CHALLENGES

function showChallenges() {
  const challenge = challenges[
    Math.floor(Math.random() * challenges.length)
  ];

  openPanel("Random Challenges", `
    <p class="eyebrow">YOUR NEXT MISSION</p>
    <div class="fact-card" id="challengeText">${challenge}</div>
    <button class="action-button" id="newChallenge">GENERATE ANOTHER</button>
  `);

  document.getElementById("newChallenge").onclick = showChallenges;
}

// MEMORY MATCHING GAME

function startMemoryGame() {
  const symbols = ["✦", "☾", "◇", "♡", "✧", "♧"];
  memoryCards = [...symbols, ...symbols].sort(() => Math.random() - .5);
  flippedCards = [];
  matchedCards = [];
  memoryLocked = false;

  openPanel("Memory Game", `
    <p class="intro">Find all matching pairs. Tap two cards at a time.</p>
    <p class="game-result" id="memoryScore">Matched: 0 / 6</p>
    <div class="game-options" id="memoryGrid"></div>
    <p class="game-result" id="memoryResult"></p>
    <button class="action-button" id="restartMemory">PLAY AGAIN</button>
  `);

  document.getElementById("restartMemory").onclick = startMemoryGame;

  const grid = document.getElementById("memoryGrid");
  grid.style.gridTemplateColumns = "repeat(4, minmax(0, 1fr))";

  memoryCards.forEach((symbol, index) => {
    const button = document.createElement("button");
    button.className = "game-option";
    button.textContent = "?";
    button.dataset.index = index;

    button.onclick = () => flipMemoryCard(index, button);

    grid.appendChild(button);
  });
}

function flipMemoryCard(index, button) {
  if (memoryLocked ||
      flippedCards.includes(index) ||
      matchedCards.includes(index)) return;

  button.textContent = memoryCards[index];
  flippedCards.push(index);

  if (flippedCards.length !== 2) return;

  const [first, second] = flippedCards;

  if (memoryCards[first] === memoryCards[second]) {
    matchedCards.push(first, second);
    flippedCards = [];

    document.getElementById("memoryScore").textContent =
      `Matched: ${matchedCards.length / 2} / 6`;

    if (matchedCards.length === memoryCards.length) {
      document.getElementById("memoryResult").textContent =
        "You found every pair. Amazing!";
      speak("You won the memory game!");
    }

  } else {
    memoryLocked = true;

    setTimeout(() => {
      const buttons = document.querySelectorAll("#memoryGrid button");

      buttons[first].textContent = "?";
      buttons[second].textContent = "?";

      flippedCards = [];
      memoryLocked = false;
    }, 850);
  }
}

// CREATE BACKGROUND STARS

const stars = document.getElementById("stars");

for (let i = 0; i < 65; i++) {
  const star = document.createElement("span");
  star.className = "star";
  star.style.left = Math.random() * 100 + "%";
  star.style.top = Math.random() * 100 + "%";
  star.style.animationDelay = Math.random() * 4 + "s";
  stars.appendChild(star);
}

// AURA NOVA WELCOME SYSTEM

const auraGreetings = [
  "Heyyy! I'm Aura Nova. Ready for some fun? What shall we play today?",
  "Hello there! AURA is online. Let's explore something exciting!",
  "Welcome back! I've got music, games and surprises waiting for you!",
  "Hey you! Your entertainment universe is ready. Shall we begin?",
  "AURA NOVA activated! Come on, let's have some fun!"
];

window.addEventListener("load", () => {

  console.log("AURA Entertainment Centre is ready.");

  const greetingText = document.getElementById("greetingText");

  const randomGreeting =
    auraGreetings[Math.floor(Math.random() * auraGreetings.length)];

  greetingText.textContent = randomGreeting;

  // Wait for the visitor to enable voice.
});


// CLEAN UP MUSIC WHEN LEAVING

window.addEventListener("beforeunload", () => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }

  

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
});


if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => console.log("Offline setup:", error));
  });
}


  
