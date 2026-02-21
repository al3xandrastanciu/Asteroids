const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const livesSpan = document.getElementById("lives");
const scoreSpan = document.getElementById("score");

const Width = canvas.width;
const Height = canvas.height;


//stare initiala
let ship;
let asteroizi = [];
let rachete = [];
const max_rachete = 3;

let keys = {
    left: false,
    right: false,
    up: false,
    down: false,
    rotLeft: false,
    rotRight: false
};

// Regenerare vieti
const puncteBonus = 300;
let scorUltimBonus = 0;

function creeareNava() {
    return {
        x: Width / 2,
        y: Height / 2,
        raza: 18,
        unghi: 0,
        viteza: 3
    };
}

function creeareAsteroid() {
    const shots = 1 + Math.floor(Math.random() * 4);
    let x, y;
    do {
        x = Math.random() * Width;
        y = Math.random() * Height;
    } while (Math.hypot(x - ship.x, y - ship.y) < 150);

    const viteza = 1 + Math.random() * 1.5;
    const unghi = Math.random() * Math.PI * 2;
    const radius = 12 + shots * 6;
    const culori = {
        1: '#a8fffb',
        2: '#c59bff',
        3: '#ffb3f6',
        4: '#ff8ab8'
    };
    return {
        x, y,
        vx: Math.cos(unghi) * viteza,
        vy: Math.sin(unghi) * viteza,
        raza: radius,
        necesar: shots,
        culoare: culori[shots] || '#ffffff'
    };
}

function creeareRacheta(x, y, unghi) {
    const viteza = 7;

    return {
        x: x,
        y: y,
        vx: Math.cos(unghi) * viteza,
        vy: Math.sin(unghi) * viteza,
        raza: 3
    };
}

function initializareJoc() {
    ship = creeareNava();
    asteroizi = [];
    for (let i = 0; i < 5; i++) {
        asteroizi.push(creeareAsteroid());
    }
    livesSpan.textContent = 3;
    scoreSpan.textContent = 0;
    scorUltimBonus = 0;
}

//input de la tastatura
document.addEventListener('keydown', function (e) {
    if (e.repeat) { return; }
    switch (e.key) {
        case 'ArrowLeft':
            keys.left = true;
            break;
        case 'ArrowRight':
            keys.right = true;
            break;
        case 'ArrowUp':
            keys.up = true;
            break;
        case 'ArrowDown':
            keys.down = true;
            break;
        case 'z':
        case 'Z':
            keys.rotLeft = true;
            break;
        case 'c':
        case 'C':
            keys.rotRight = true;
            break;
    }
});

document.addEventListener('keyup', function (e) {
    switch (e.key) {
        case 'ArrowLeft':
            keys.left = false;
            break;
        case 'ArrowRight':
            keys.right = false;
            break;
        case 'ArrowUp':
            keys.up = false;
            break;
        case 'ArrowDown':
            keys.down = false;
            break;
        case 'z':
        case 'Z':
            keys.rotLeft = false;
            break;
        case 'c':
        case 'C':
            keys.rotRight = false;
            break;
        case 'x':
        case 'X':
            lanseazaRacheta();
            break;
    }
});

//controale touchscreen
function initTouchControls() {
    const btnUp = document.getElementById('btn-up');
    const btnDown = document.getElementById('btn-down');
    const btnLeft = document.getElementById('btn-left');
    const btnRight = document.getElementById('btn-right');
    const btnRotLeft = document.getElementById('btn-rot-left');
    const btnRotRight = document.getElementById('btn-rot-right');
    const btnFire = document.getElementById('btn-fire');

    if (btnUp) {
        btnUp.addEventListener('touchstart', (e) => { e.preventDefault(); keys.up = true; });
        btnUp.addEventListener('touchend', (e) => { e.preventDefault(); keys.up = false; });
    }
    if (btnDown) {
        btnDown.addEventListener('touchstart', (e) => { e.preventDefault(); keys.down = true; });
        btnDown.addEventListener('touchend', (e) => { e.preventDefault(); keys.down = false; });
    }
    if (btnLeft) {
        btnLeft.addEventListener('touchstart', (e) => { e.preventDefault(); keys.left = true; });
        btnLeft.addEventListener('touchend', (e) => { e.preventDefault(); keys.left = false; });
    }
    if (btnRight) {
        btnRight.addEventListener('touchstart', (e) => { e.preventDefault(); keys.right = true; });
        btnRight.addEventListener('touchend', (e) => { e.preventDefault(); keys.right = false; });
    }
    if (btnRotLeft) {
        btnRotLeft.addEventListener('touchstart', (e) => { e.preventDefault(); keys.rotLeft = true; });
        btnRotLeft.addEventListener('touchend', (e) => { e.preventDefault(); keys.rotLeft = false; });
    }
    if (btnRotRight) {
        btnRotRight.addEventListener('touchstart', (e) => { e.preventDefault(); keys.rotRight = true; });
        btnRotRight.addEventListener('touchend', (e) => { e.preventDefault(); keys.rotRight = false; });
    }
    if (btnFire) {
        btnFire.addEventListener('touchstart', (e) => { e.preventDefault(); lanseazaRacheta(); });
    }
}


function lanseazaRacheta() {
    if (rachete.length >= max_rachete) { return; }
    const startX = ship.x + Math.cos(ship.unghi) * ship.raza;
    const startY = ship.y + Math.sin(ship.unghi) * ship.raza;

    rachete.push(creeareRacheta(startX, startY, ship.unghi));
}

//logica miscare nava
function update() {
    if (keys.left) {
        ship.x -= ship.viteza;
    }
    if (keys.right) {
        ship.x += ship.viteza;
    }
    if (keys.up) {
        ship.y -= ship.viteza;
    }
    if (keys.down) {
        ship.y += ship.viteza;
    }

    const r = ship.raza;
    if (ship.x < r) ship.x = r;
    if (ship.x > Width - r) ship.x = Width - r;
    if (ship.y < r) ship.y = r;
    if (ship.y > Height - r) ship.y = Height - r;

    //rotire cu tastele z si c
    if (keys.rotLeft) {
        ship.unghi -= 0.07;
    }
    if (keys.rotRight) {
        ship.unghi += 0.07;
    }

    rachete.forEach(r => {
        r.x += r.vx;
        r.y += r.vy;
    });

    rachete = rachete.filter(r =>
        r.x >= 0 && r.x <= Width && r.y >= 0 && r.y <= Height
    );

    //miscare asteroizi
    asteroizi.forEach(a => {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < -a.raza) a.x = Width + a.raza;
        if (a.x > Width + a.raza) a.x = -a.raza;
        if (a.y < -a.raza) a.y = Height + a.raza;
        if (a.y > Height + a.raza) a.y = -a.raza;
    });

    //coliziuni asteroizi
    for (let i = 0; i < asteroizi.length; i++) {
        for (let j = i + 1; j < asteroizi.length; j++) {
            const a1 = asteroizi[i];
            const a2 = asteroizi[j];

            const dx = a1.x - a2.x;
            const dy = a1.y - a2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < a1.raza + a2.raza) {
                const tx = a1.vx;
                const ty = a1.vy;

                a1.vx = a2.vx;
                a1.vy = a2.vy;

                a2.vx = tx;
                a2.vy = ty;
            }
        }
    }

    //coliziuni rachete cu asteroizi
    for (let i = asteroizi.length - 1; i >= 0; i--) {
        const a = asteroizi[i];

        for (let j = rachete.length - 1; j >= 0; j--) {
            const r = rachete[j];

            const dx = a.x - r.x;
            const dy = a.y - r.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < a.raza) {
                rachete.splice(j, 1);
                a.necesar--;

                if (a.necesar <= 0) {
                    scoreSpan.textContent = Number(scoreSpan.textContent) + 50;

                    asteroizi.splice(i, 1);
                    asteroizi.push(creeareAsteroid());
                } else {
                    a.raza -= 4;
                    a.culoare = "#ffffff";
                }
                break;
            }
        }
    }

    //regenerare vieti la anumit scor
    const scorCurent = Number(scoreSpan.textContent);
    if (scorCurent >= scorUltimBonus + puncteBonus) {
        let vieti = Number(livesSpan.textContent);
        vieti++;
        livesSpan.textContent = vieti;
        scorUltimBonus += puncteBonus;
        alert("Bonus viata! Ai primit o viata suplimentara!");
    }

    //coliziune nava asteroizi
    for (let i = 0; i < asteroizi.length; i++) {
        const a = asteroizi[i];

        const dx = a.x - ship.x;
        const dy = a.y - ship.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < a.raza + ship.raza) {
            let vieti = Number(livesSpan.textContent);
            vieti--;
            livesSpan.textContent = vieti;

            if (vieti <= 0) {
                salvareScor();
                alert("GAME OVER!");
                initializareJoc();
                return;
            }
            ship = creeareNava();
            rachete = [];
            return;
        }
    }

}

function desenareNava() {
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.unghi);

    ctx.beginPath();
    ctx.moveTo(ship.raza, 0);
    ctx.lineTo(-ship.raza * 0.7, -ship.raza * 0.6);
    ctx.lineTo(-ship.raza * 0.7, ship.raza * 0.6);
    ctx.closePath();

    ctx.fillStyle = '#b19bff';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.restore();
}

function desenareAsteroizi() {
    asteroizi.forEach(function (a) {
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.raza, 0, Math.PI * 2);
        ctx.fillStyle = a.culoare;
        ctx.fill();
        ctx.strokeStyle = '#333333';
        ctx.stroke();

        ctx.fillStyle = '#000000';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(a.necesar, a.x, a.y);
    });
}

function desenareFundal() {
    const grad = ctx.createLinearGradient(0, 0, 0, Height);
    grad.addColorStop(0, "#0a0216");
    grad.addColorStop(1, "#0b0d33");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, Width, Height);

    ctx.fillStyle = "#7acbff";
    for (let i = 0; i < 40; i++) {
        const x = (i * 53) % Width;
        const y = (i * 71) % Height;
        ctx.fillRect(x, y, 2, 2);
    }
    ctx.fillStyle = "#ff9bd2";
    for (let i = 0; i < 40; i++) {
        const x = (i * 91) % Width;
        const y = (i * 49) % Height;
        ctx.fillRect(x, y, 2, 2);
    }
}

function desenareRachete() {
    ctx.fillStyle = '#ff9bd2';
    rachete.forEach(r => {
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.raza, 0, Math.PI * 2);
        ctx.fill();
    });
}

function desen() {
    desenareFundal();
    desenareAsteroizi();
    desenareRachete();
    desenareNava();
    document.getElementById("rockets-count").textContent = rachete.length + " / " + max_rachete;

}

function loop() {
    update();
    desen();
    requestAnimationFrame(loop);
}

// top 5 scoruri
function salvareScor() {
    const nume = document.getElementById('player-name').value.trim() || 'Anonim';
    const scor = Number(scoreSpan.textContent);

    let scoruri = obtineTopScoruri();
    scoruri.push({ nume: nume, scor: scor });

    // Sortare descrescatoare dupa scor
    scoruri.sort((a, b) => b.scor - a.scor);

    // Pastreaza doar top 5
    scoruri = scoruri.slice(0, 5);
    localStorage.setItem('asteroidsTopScoruri', JSON.stringify(scoruri));

    afisareTopScoruri();
}

function obtineTopScoruri() {
    const scoruriJSON = localStorage.getItem('asteroidsTopScoruri');
    if (scoruriJSON) {
        return JSON.parse(scoruriJSON);
    }
    return [];
}

function afisareTopScoruri() {
    const scoruri = obtineTopScoruri();
    const lista = document.getElementById('scores-list');

    if (!lista) return;

    lista.innerHTML = '';

    if (scoruri.length === 0) {
        lista.innerHTML = '<li>Nici un scor inca</li>';
        return;
    }

    scoruri.forEach(item => {
        const li = document.createElement('li');
        li.textContent = `${item.nume}: ${item.scor}`;
        lista.appendChild(li);
    });
}

initializareJoc();
initTouchControls();
afisareTopScoruri();
loop();
