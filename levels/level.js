// Elemente holen
const scene = document.getElementById('scene');
const leftCharacter   = document.getElementById('leftCharacter');
const middleCharacter = document.getElementById('middleCharacter');
const rightCharacter  = document.getElementById('rightCharacter');
const dialogueBox = document.getElementById('dialogueBox');

// Fokusbild vorbereiten (bereits im HTML vorhanden)
const focusImage = document.getElementById('focusImage');

// Quizcontainer erzeugen
const quizBox = document.createElement('div');
quizBox.id = 'quizBox';
quizBox.style.position = 'absolute';
quizBox.style.bottom = '30px';
quizBox.style.left = '50%';
quizBox.style.transform = 'translateX(-50%)';
quizBox.style.width = '80%';
quizBox.style.display = 'none';
quizBox.style.flexDirection = 'column';
quizBox.style.gap = '10px';
scene.appendChild(quizBox);

// Corner Glow (Leuchtspot in einer Ecke)
let cornerGlow = document.getElementById('corner-glow');
if (!cornerGlow) {
  cornerGlow = document.createElement('div');
  cornerGlow.id = 'corner-glow';
  scene.appendChild(cornerGlow);
}

// Daten laden
let dialog = [];
let dialogMap = {};
let currentId = null;
let activeEffectInterval = null;

const dialogJson = document.getElementById('dialogData').textContent || '[]';
try {
  dialog = JSON.parse(dialogJson);
} catch (e) {
  console.error('Dialog-JSON fehlerhaft:', e);
  dialog = [];
}

// Index nach ID
dialog.forEach(entry => {
  if (entry.id) dialogMap[entry.id] = entry;
});

// Start
if (dialog.length > 0) {
  currentId = dialog[0].id;
  showStep(currentId);
} else {
  dialogueBox.textContent = 'Keine Dialogdaten gefunden.';
}

function showStep(id) {
  const entry = dialogMap[id];
  if (!entry) return;

  // Hintergrund
  if (entry.bg) {
    scene.style.backgroundImage = `url('../assets/img/${entry.bg}')`;
  }

  // LEFT slot
  if (entry.left !== undefined) {
    if (entry.left) {
      leftCharacter.src = `../assets/img/${entry.left}`;
      leftCharacter.style.opacity = 1;
      if (entry.leftAnimation) {
        leftCharacter.classList.remove('animate-left'); void leftCharacter.offsetWidth;
        leftCharacter.classList.add('animate-left');
      } else {
        leftCharacter.classList.remove('animate-left');
      }
    } else {
      leftCharacter.src = '';
      leftCharacter.style.opacity = 0;
      leftCharacter.classList.remove('animate-left');
    }
  }

  // MIDDLE slot
  if (entry.middle !== undefined) {
    if (entry.middle) {
      middleCharacter.src = `../assets/img/${entry.middle}`;
      middleCharacter.style.opacity = 1;
      if (entry.middleAnimation) {
        middleCharacter.classList.remove('animate-middle'); void middleCharacter.offsetWidth;
        middleCharacter.classList.add('animate-middle');
      } else {
        middleCharacter.classList.remove('animate-middle');
      }
    } else {
      middleCharacter.src = '';
      middleCharacter.style.opacity = 0;
      middleCharacter.classList.remove('animate-middle');
    }
  }

  // RIGHT slot
  if (entry.right !== undefined) {
    if (entry.right) {
      rightCharacter.src = `../assets/img/${entry.right}`;
      rightCharacter.style.opacity = 1;
      if (entry.rightAnimation) {
        rightCharacter.classList.remove('animate-right'); void rightCharacter.offsetWidth;
        rightCharacter.classList.add('animate-right');
      } else {
        rightCharacter.classList.remove('animate-right');
      }
    } else {
      rightCharacter.src = '';
      rightCharacter.style.opacity = 0;
      rightCharacter.classList.remove('animate-right');
    }
  }

  // Fokusbild (Objekt im Zentrum)
  if (entry.focusImage) {
    focusImage.src = `../assets/img/${entry.focusImage}`;
    focusImage.style.display = 'block';
  } else {
    focusImage.style.display = 'none';
  }

  // Effektsteuerung
  if (activeEffectInterval) { clearInterval(activeEffectInterval); activeEffectInterval = null; }
  if (entry.effect) {
    const effect = entry.effect;
    const triggerEffect = () => {
      if (effect.type === 'shake') {
        scene.classList.add('shake');
        setTimeout(() => scene.classList.remove('shake'), 300);
      } else if (effect.type === 'cornerGlow') {
        const { topPct = 5, leftPct = 80, sizePx = 200 } = effect;
        cornerGlow.style.width = `${sizePx}px`;
        cornerGlow.style.height = `${sizePx}px`;
        cornerGlow.style.top = `calc(${topPct}% - ${sizePx/2}px)`;
        cornerGlow.style.left = `calc(${leftPct}% - ${sizePx/2}px)`;
        cornerGlow.style.opacity = '0.9';
        cornerGlow.style.transform = 'scale(1.1)';
        setTimeout(() => {
          cornerGlow.style.opacity = '0';
          cornerGlow.style.transform = 'scale(1)';
        }, 250);
      }
    };

    if (effect.repeat) {
      const interval = effect.interval || 5000;
      triggerEffect();
      activeEffectInterval = setInterval(triggerEffect, interval);
    } else {
      triggerEffect();
    }
  }

  // Typen: dialog / quiz / end
  if (entry.type === 'dialog') {
    quizBox.style.display = 'none';
    dialogueBox.style.display = 'block';
    dialogueBox.innerHTML = entry.text || '';
    dialogueBox.onclick = () => {
      if (entry.next) { currentId = entry.next; showStep(currentId); }
    };

  } else if (entry.type === 'quiz') {
    dialogueBox.style.display = 'none';
    quizBox.innerHTML = '';
    quizBox.style.display = 'flex';

    const questionEl = document.createElement('div');
    questionEl.innerHTML = entry.question || '';
    questionEl.style.background = 'rgba(0,0,0,0.7)';
    questionEl.style.color = '#fff';
    questionEl.style.padding = '15px';
    questionEl.style.borderRadius = '10px';
    questionEl.style.textAlign = 'center';
    quizBox.appendChild(questionEl);

    (entry.choices || []).forEach(choice => {
      const btn = document.createElement('button');
      btn.textContent = choice.text || '';
      btn.style.padding = '12px';
      btn.style.fontSize = '16px';
      btn.style.cursor = 'pointer';
      btn.style.borderRadius = '8px';
      btn.onclick = () => {
        quizBox.style.display = 'none';
        if (choice.goto) { currentId = choice.goto; showStep(currentId); }
      };
      quizBox.appendChild(btn);
    });

  } else if (entry.type === 'end') {
    quizBox.style.display = 'none';
    dialogueBox.style.display = 'block';
    const btn = entry.button ? `<br><br><a href="${entry.button.href}" style="color:#f5c842;text-decoration:underline;">${entry.button.text}</a>` : '';
    dialogueBox.innerHTML = (entry.text || '') + btn;
    dialogueBox.onclick = null;
  }
if (entry.speaker && entry.speaker !== "none") {
  const target =
    entry.speaker === 'left'   ? leftCharacter   :
    entry.speaker === 'right'  ? rightCharacter  :
    entry.speaker === 'center' ? centerCharacter : null;

  // Intensität und Dauer aus JSON, mit Defaults
  const intensity = entry.speakIntensity || "soft";
  const duration  = entry.speakDuration  || 280;

  playSpeak(target, intensity, duration);
}


}
function playSpeak(el, intensity = "soft", duration = 280) {
  if (!el) return;
  el.classList.remove('speak-soft', 'speak-strong');
  void el.offsetWidth; // Reflow, damit die Animation neu startet
  el.classList.add(`speak-${intensity}`);
  el.style.animationDuration = duration + "ms";
}
