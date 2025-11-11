const defaultEntries = [
    { name: 'C++', color: '#00599C' },
    { name: 'C#', color: '#9B4F96' },
    { name: 'HTML', color: '#E34F26' },
    { name: 'CSS', color: '#264DE4' },
    { name: 'JAVA', color: '#007396' },
    { name: 'JAVASCRIPT', color: '#F7DF1E' },
    { name: 'ANGULAR', color: '#DD0031' },
    { name: 'REACT', color: '#61DAFB' },
    { name: 'SQL', color: '#4479A1' }
];

const entries = [...defaultEntries];
const results = [];

let currentRotation = 0;
let isSpinning = false;
let selectedWinner = null;
let audioContext = null;
let spinSpeed = 2.0; // Default speed multiplier
let currentLanguage = 'ka'; // Default language

// DOM Elements
document.getElementById('clearAllBtn').addEventListener('click', clearAllEntries);
const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const confettiCanvas = document.getElementById('confettiCanvas');
const confettiCtx = confettiCanvas.getContext('2d');
const spinBtn = document.getElementById('spinBtn');
const modal = document.getElementById('winnerModal');
const winnerText = document.getElementById('winnerText');
const closeModal = document.getElementById('closeModal');
const closeBtn = document.getElementById('closeBtn');
const removeBtn = document.getElementById('removeBtn');
const entriesList = document.getElementById('entriesList');
const addEntryBtn = document.getElementById('addEntryBtn');
const entryNameInput = document.getElementById('entryName');
const entryColorInput = document.getElementById('entryColor');
const shuffleBtn = document.getElementById('shuffleBtn');
const sortBtn = document.getElementById('sortBtn');
const themeBtn = document.getElementById('themeBtn');
const speedControl = document.getElementById('speedControl');
const speedValue = document.getElementById('speedValue');
const entriesTab = document.getElementById('entriesTab');
const resultsTab = document.getElementById('resultsTab');
const resultsList = document.getElementById('resultsList');
const langBtn = document.getElementById('langBtn');

// Language translations
const translations = {
    en: {
        spin: 'Spin',
        speed: 'Speed',
        entries: 'Entries',
        results: 'Results',
        shuffle: '🔀 Shuffle',
        sort: '📊 Sort',
        clearAll: '🗑️ Clear All',
        add: '+ Add',
        placeholder: 'Enter name...',
        close: 'Close',
        remove: 'Remove',
        winner: 'We have a winner!',
        noResults: 'No results yet',
        nameRequired: 'Please enter a name!',
        alreadyExists: 'This entry already exists!'
    },
    ka: {
        spin: 'დატრიალება',
        speed: 'სიჩქარე',
        entries: 'ელემენტები',
        results: 'შედეგები',
        shuffle: '🔀 არევა',
        sort: '📊 დალაგება',
        clearAll: '🗑️ ყველას წაშლა',
        add: '+ დამატება',
        placeholder: 'შეიყვანეთ სახელი...',
        close: 'დახურვა',
        remove: 'წაშლა',
        winner: 'გვყავს გამარჯვებული!',
        noResults: 'ჯერ არ არის შედეგები',
        nameRequired: 'გთხოვთ შეიყვანოთ სახელი!',
        alreadyExists: 'ეს ელემენტი უკვე არსებობს!'
    }
};


// yvele elementis washla
function clearAllEntries() {
    entries.splice(0, entries.length);
    drawWheel();
    updateEntriesList();
    updateLanguage();
}



// Confetti Setup
confettiCanvas.width = window.innerWidth;
confettiCanvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
});

// Confetti Particle Class
class ConfettiParticle {
    constructor() {
        this.x = Math.random() * confettiCanvas.width;
        this.y = -20;
        this.size = Math.random() * 8 + 4;
        this.speedY = Math.random() * 3 + 2;
        this.speedX = Math.random() * 4 - 2;
        this.color = this.getRandomColor();
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 10 - 5;
        this.gravity = 0.05;
    }
    
    getRandomColor() {
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.speedY += this.gravity;
        this.rotation += this.rotationSpeed;
        
        if (this.y > confettiCanvas.height) {
            return false;
        }
        return true;
    }
    
    draw() {
        confettiCtx.save();
        confettiCtx.translate(this.x, this.y);
        confettiCtx.rotate(this.rotation * Math.PI / 180);
        confettiCtx.fillStyle = this.color;
        confettiCtx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        confettiCtx.restore();
    }
}

let confettiParticles = [];

function createConfetti() {
    for (let i = 0; i < 150; i++) {
        setTimeout(() => {
            confettiParticles.push(new ConfettiParticle());
        }, i * 10);
    }
}

function animateConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    
    confettiParticles = confettiParticles.filter(particle => {
        particle.draw();
        return particle.update();
    });
    
    if (confettiParticles.length > 0) {
        requestAnimationFrame(animateConfetti);
    }
}

// Speed Control
speedControl.addEventListener('input', (e) => {
    spinSpeed = parseFloat(e.target.value);
    updateSpeedDisplay();
});

function updateSpeedDisplay() {
    let displayText = spinSpeed.toFixed(1) + 'x';
    
    if (currentLanguage === 'ka') {
        if (spinSpeed === 0.5) displayText = '0.5x';
        else if (spinSpeed === 1.0) displayText = '1.0x ';
        else if (spinSpeed === 1.5) displayText = '1.5x';
        else if (spinSpeed === 2.0) displayText = '2.0x';
        else if (spinSpeed === 2.5) displayText = '2.5x';
        else if (spinSpeed === 3.0) displayText = '3.0x';
    } else {
        if (spinSpeed === 0.5) displayText = '0.5x';
        else if (spinSpeed === 1.0) displayText = '1.0x';
        else if (spinSpeed === 1.5) displayText = '1.5x';
        else if (spinSpeed === 2.0) displayText = '2.0x';
        else if (spinSpeed === 2.5) displayText = '2.5x';
        else if (spinSpeed === 3.0) displayText = '3.0x';
    }
    
    speedValue.textContent = displayText;
}

// Theme functionality
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        themeBtn.textContent = '🌙';
    } else {
        themeBtn.textContent = '☀️';
    }
}

function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    themeBtn.textContent = isLight ? '🌙' : '☀️';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
}

// Language functionality
function initLanguage() {
    const savedLang = localStorage.getItem('language') || 'ka';
    currentLanguage = savedLang;
    updateLanguage();
}

function toggleLanguage() {
    currentLanguage = currentLanguage === 'en' ? 'ka' : 'en';
    localStorage.setItem('language', currentLanguage);
    updateLanguage();
}

function updateLanguage() {
    const t = translations[currentLanguage];
    
    // Update button texts
    spinBtn.textContent = t.spin;
    document.querySelector('.speed-control label').innerHTML = `<span>⚡</span> ${t.speed}`;
    entriesTab.innerHTML = `${t.entries} <span class="badge">${entries.length}</span>`;
    resultsTab.innerHTML = `${t.results} <span class="badge-results">${results.length}</span>`;
    shuffleBtn.textContent = t.shuffle;
    sortBtn.textContent = t.sort;
    addEntryBtn.textContent = t.add;
    document.getElementById('clearAllBtn').textContent = t.clearAll;
    entryNameInput.placeholder = t.placeholder;
    closeBtn.textContent = t.close;
    removeBtn.textContent = t.remove;
    document.querySelector('.modal-header span').textContent = t.winner;
    
    // Update language button
    langBtn.textContent = currentLanguage === 'en' ? 'ქარ' : 'ENG';
    
    // Update results list if empty
    if (results.length === 0) {
        resultsList.innerHTML = `<div style="text-align: center; padding: 40px; color: #888;">${t.noResults}</div>`;
    }
    
    // Update speed display
    updateSpeedDisplay();
}

// Audio functions
function initAudio() {
    try {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
    } catch(e) {
        console.log('AudioContext initialization error:', e);
    }
}

function playTickSound(speed) {
    try {
        if (!audioContext) return;
        
        const now = audioContext.currentTime;
        
        const bufferSize = audioContext.sampleRate * 0.05;
        const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noise = audioContext.createBufferSource();
        noise.buffer = buffer;
        
        const noiseFilter = audioContext.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.value = 2000;
        noiseFilter.Q.value = 20;
        
        const noiseGain = audioContext.createGain();
        noiseGain.gain.setValueAtTime(0.15, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
        
        const oscillator = audioContext.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(800 + speed * 400, now);
        
        const gainNode = audioContext.createGain();
        gainNode.gain.setValueAtTime(0.25, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        
        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(audioContext.destination);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        noise.start(now);
        noise.stop(now + 0.05);
        
        oscillator.start(now);
        oscillator.stop(now + 0.04);
        
    } catch(e) {}
}

function playWinSound() {
    try {
        if (!audioContext) return;
        
        const now = audioContext.currentTime;
        
        const frequencies = [523.25, 659.25, 783.99, 1046.50];
        
        frequencies.forEach((freq, i) => {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.type = 'sine';
            oscillator.frequency.value = freq;
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            const startTime = now + i * 0.08;
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.6);
            
            oscillator.start(startTime);
            oscillator.stop(startTime + 0.6);
        });
        
        for (let i = 0; i < 5; i++) {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.type = 'sine';
            oscillator.frequency.value = 1500 + Math.random() * 1000;
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            const startTime = now + 0.3 + i * 0.06;
            gainNode.gain.setValueAtTime(0.1, startTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
            
            oscillator.start(startTime);
            oscillator.stop(startTime + 0.15);
        }
        
    } catch(e) {
        console.log('Win sound error:', e);
    }
}

let soundsInitialized = false;

function drawWheel() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = canvas.width / 2;
    const sliceAngle = (2 * Math.PI) / entries.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    entries.forEach((entry, i) => {
        const startAngle = i * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = entry.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 20px Arial';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 3;
        ctx.fillText(entry.name, radius - 30, 10);
        ctx.restore();
    });
}

function updateEntriesList() {
    entriesList.innerHTML = '';
    entries.forEach((entry, index) => {
        const div = document.createElement('div');
        div.className = 'entry-item';
        div.style.borderLeft = `4px solid ${entry.color}`;
        
        const nameContainer = document.createElement('div');
        nameContainer.style.display = 'flex';
        nameContainer.style.alignItems = 'center';
        
        const nameSpan = document.createElement('span');
        nameSpan.textContent = entry.name;
        nameContainer.appendChild(nameSpan);
        
        const isDefault = defaultEntries.some(e => e.name === entry.name);
        if (isDefault) {
            const badge = document.createElement('span');
            badge.className = 'default-badge';
            badge.textContent = 'DEFAULT';
            nameContainer.appendChild(badge);
        }
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-entry-btn';
        deleteBtn.textContent = '✕';
        deleteBtn.onclick = (e) => {
            e.stopPropagation();
            deleteEntry(index);
        };
        
        div.appendChild(nameContainer);
        div.appendChild(deleteBtn);
        entriesList.appendChild(div);
    });
    
    document.querySelector('.badge').textContent = entries.length;
}

function updateResultsList() {
    const t = translations[currentLanguage];
    resultsList.innerHTML = '';
    if (results.length === 0) {
        resultsList.innerHTML = `<div style="text-align: center; padding: 40px; color: #888;">${t.noResults}</div>`;
        return;
    }
    
    results.slice().reverse().forEach((result) => {
        const div = document.createElement('div');
        div.className = 'result-item';
        div.style.borderLeft = `4px solid ${result.color}`;
        
        const nameDiv = document.createElement('div');
        nameDiv.className = 'result-name';
        nameDiv.textContent = result.name;
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'result-time';
        timeDiv.textContent = result.time;
        
        div.appendChild(nameDiv);
        div.appendChild(timeDiv);
        resultsList.appendChild(div);
    });
    
    document.querySelector('.badge-results').textContent = results.length;
}

function spinWheel() {
    if (isSpinning || entries.length === 0) return;

    if (!soundsInitialized) {
        initAudio();
        soundsInitialized = true;
    }

    isSpinning = true;
    spinBtn.disabled = true;

    const spins = 5 + Math.random() * 5;
    const extraDegrees = Math.random() * 360;
    const totalRotation = spins * 360 + extraDegrees;

    // Adjust duration based on speed (inverse relationship)
    const baseDuration = 4000;
    const duration = baseDuration / spinSpeed;
    
    const startTime = Date.now();
    const startRotation = currentRotation;
    
    let lastSegment = -1;
    let lastTickTime = 0;

    function animate() {
        const now = Date.now();
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const easeOut = 1 - Math.pow(1 - progress, 3);
        currentRotation = startRotation + totalRotation * easeOut;

        canvas.style.transform = `rotate(${currentRotation}deg)`;
        
        const normalizedRotation = currentRotation % 360;
        const sliceAngle = 360 / entries.length;
        const currentSegment = Math.floor((360 - normalizedRotation + sliceAngle / 2) / sliceAngle) % entries.length;
        
        if (currentSegment !== lastSegment) {
            const speed = 1 - progress;
            const minInterval = 30 / spinSpeed;
            
            if (elapsed - lastTickTime > minInterval) {
                playTickSound(speed);
                lastSegment = currentSegment;
                lastTickTime = elapsed;
            }
        }

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            const normalizedRotation = (360 - (currentRotation % 360)) % 360;
            const sliceAngle = 360 / entries.length;
            const winningIndex = Math.floor(normalizedRotation / sliceAngle) % entries.length;
            selectedWinner = entries[winningIndex];
            
            setTimeout(() => {
                playWinSound();
                createConfetti();
                animateConfetti();
            }, 200);
            
            const now = new Date();
            const timeStr = now.toLocaleTimeString('ka-GE', { hour: '2-digit', minute: '2-digit' });
            results.push({
                name: selectedWinner.name,
                color: selectedWinner.color,
                time: timeStr
            });
            
            updateResultsList();
            showWinner(selectedWinner);

            isSpinning = false;
            spinBtn.disabled = false;
        }
    }

    animate();
}

function showWinner(winner) {
    winnerText.textContent = winner.name;
    modal.classList.add('show');
}

function hideModal() {
    modal.classList.remove('show');
}

function removeWinner() {
    if (selectedWinner) {
        const index = entries.findIndex(e => e.name === selectedWinner.name);
        if (index !== -1) {
            entries.splice(index, 1);
            drawWheel();
            updateEntriesList();
        }
    }
    hideModal();
}

function addEntry() {
    const t = translations[currentLanguage];
    const name = entryNameInput.value.trim();
    let color = entryColorInput.value;
    
    if (!name) {
        alert(t.nameRequired);
        return;
    }
    
    if (entries.some(e => e.name.toLowerCase() === name.toLowerCase())) {
        alert(t.alreadyExists);
        return;
    }
    
    if (color === '#667eea' || !color) {
        const randomColors = [
            '#FF8C42', '#FF3C38', '#A23E48', '#6B2D5C', '#3C91E6',
            '#342EAD', '#2D6A4F', '#95D5B2', '#FFD23F', '#EE4266',
            '#540D6E', '#48BFE3', '#FF9F1C', '#9B5DE5', '#00BBF9'
        ];
        color = randomColors[Math.floor(Math.random() * randomColors.length)];
    }
    
    entries.push({ name, color });
    drawWheel();
    updateEntriesList();
    
    entryNameInput.value = '';
    entryColorInput.value = '#667eea';
    entryNameInput.focus();
    
    // Update entries tab
    // Update entries tab badge
    updateLanguage();
}

function deleteEntry(index) {
    entries.splice(index, 1);
    drawWheel();
    updateEntriesList();
    updateLanguage();
}

function shuffleEntries() {
    for (let i = entries.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [entries[i], entries[j]] = [entries[j], entries[i]];
    }
    drawWheel();
    updateEntriesList();
}

function sortEntries() {
    entries.sort((a, b) => a.name.localeCompare(b.name));
    drawWheel();
    updateEntriesList();
}

function switchTab(tab) {
    if (tab === 'entries') {
        entriesTab.classList.add('active');
        resultsTab.classList.remove('active');
        entriesList.style.display = 'block';
        resultsList.style.display = 'none';
    } else {
        entriesTab.classList.remove('active');
        resultsTab.classList.add('active');
        entriesList.style.display = 'none';
        resultsList.style.display = 'block';
    }
}

// Event Listeners
spinBtn.addEventListener('click', spinWheel);
closeModal.addEventListener('click', hideModal);
closeBtn.addEventListener('click', hideModal);
removeBtn.addEventListener('click', removeWinner);
addEntryBtn.addEventListener('click', addEntry);
shuffleBtn.addEventListener('click', shuffleEntries);
sortBtn.addEventListener('click', sortEntries);
themeBtn.addEventListener('click', toggleTheme);
langBtn.addEventListener('click', toggleLanguage);
entriesTab.addEventListener('click', () => switchTab('entries'));
resultsTab.addEventListener('click', () => switchTab('results'));

entryNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addEntry();
    }
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        hideModal();
    }
});

// Initialize
initTheme();
initLanguage();
drawWheel();
updateEntriesList();
updateResultsList();