(function () {
    'use strict';

    const gameControl = document.querySelector('#gamestart');
    const game = document.querySelector('#game');
    const actionArea = document.querySelector('#actions');
    const score = document.querySelector('#score');
    const footer = document.querySelector('footer');

    const diceSound = new Audio('sounds/dice.mp3');
    const cheerSound = new Audio('sounds/clapping.wav');

    diceSound.volume = 0.6;
    cheerSound.volume = 0.4;

    const gameData = {
        dice: [
            'images/dice1.jpg',
            'images/dice2.jpg',
            'images/dice3.jpg',
            'images/dice4.jpg',
            'images/dice5.jpg',
            'images/dice6.jpg'
        ],
        players: ['', ''],
        score: [0, 0],
        roll1: 0,
        roll2: 0,
        rollSum: 0,
        index: 0,
        gameEnd: 29
    };

    const faceRotations = {
        1: { x: 0,   y: 0 },
        2: { x: -90, y: 0 },
        3: { x: 0,   y: -90 },
        4: { x: 0,   y: 90 },
        5: { x: 90,  y: 0 },
        6: { x: 0,   y: 180 }
    };

    let rollCount = 0;

    let roll;
    let rollText;
    let pass;
    let result;

    gameControl.addEventListener('submit', function (event) {
        event.preventDefault();

        const player1 = document.querySelector('#player1');
        const player2 = document.querySelector('#player2');

        player1.value = player1.value.trim();
        player2.value = player2.value.trim();

        if (!gameControl.reportValidity()) {
            return;
        }

        gameData.players[0] = player1.value;
        gameData.players[1] = player2.value;

        
        gameData.index = Math.round(Math.random());

        score.innerHTML = `
            <header class="players">
                <span id="name1"></span>
                <span id="name2"></span>
            </header>

            <p id="player1s"></p>
            <p id="player2s"></p>
        `;

        document.querySelector('#name1').textContent = gameData.players[0];
        document.querySelector('#name2').textContent = gameData.players[1];

        game.innerHTML = `
            <div class="scene">
                <div class="die" id="die1"></div>
            </div>

            <div class="scene">
                <div class="die" id="die2"></div>
            </div>

            <p id="result" role="status"></p>
        `;

        buildDie(document.querySelector('#die1'));
        buildDie(document.querySelector('#die2'));

        result = document.querySelector('#result');

        if (document.querySelector('#roll') === null) {
            actionArea.innerHTML = `
                <button type="button" id="roll">
                    <img src="images/button.png" alt="">
                    <span id="rollText">Roll dice</span>
                </button>

                <button type="button" id="pass" disabled>Pass →</button>
            `;
        }

        roll = document.querySelector('#roll');
        rollText = document.querySelector('#rollText');
        pass = document.querySelector('#pass');

        roll.addEventListener('click', function () {
            if (gameData.score[gameData.index] > gameData.gameEnd) {
                location.reload();
            } else {
                throwDice();
            }
        });

        pass.addEventListener('click', switchPlayer);

        const quit = document.createElement('button');
        quit.id = 'quit';
        quit.type = 'button';
        quit.textContent = 'Quit';
        footer.appendChild(quit);

        quit.addEventListener('click', function () {
            location.reload();
        });

        gameControl.hidden = true;
        actionArea.hidden = false;
        footer.hidden = false;

        showCurrentScore();
        setUpTurn();
    });

    function makeFace(number) {
        const face = document.createElement('img');

        face.className = 'face face-' + number;
        face.src = gameData.dice[number - 1];
        face.alt = '';

        return face;
    }

    function buildDie(die) {
        for (let number = 1; number <= 6; number++) {
            die.appendChild(makeFace(number));
        }
    }

    function setUpTurn() {
        const currentPlayer = gameData.players[gameData.index];
        const name1 = document.querySelector('#name1');
        const name2 = document.querySelector('#name2');

        if (gameData.index === 0) {
            name1.classList.add('active');
            name2.classList.remove('active');
        } else {
            name1.classList.remove('active');
            name2.classList.add('active');
        }

        result.textContent = currentPlayer + "'s turn";

        rollText.textContent = 'Roll dice';
        roll.disabled = false;
        pass.disabled = true;
        roll.focus();
    }

    function rollOneDie() {
        return Math.floor(Math.random() * 6) + 1;
    }

    function turnDie(die, number) {
        const angle = faceRotations[number];
        const extraSpins = rollCount * 360;
        const x = angle.x + extraSpins;
        const y = angle.y + extraSpins;

        die.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
    }

    function throwDice() {
        roll.disabled = true;
        pass.disabled = true;
        rollText.textContent = 'Rolling…';
        result.textContent = '';

        diceSound.currentTime = 0;
        diceSound.play();

        rollCount++;

        gameData.roll1 = rollOneDie();
        gameData.roll2 = rollOneDie();
        gameData.rollSum = gameData.roll1 + gameData.roll2;

        turnDie(document.querySelector('#die1'), gameData.roll1);
        turnDie(document.querySelector('#die2'), gameData.roll2);

        setTimeout(checkRoll, 1000);
    }

function checkRoll() {
    const currentPlayer = gameData.players[gameData.index];

    if (gameData.roll1 === 1 && gameData.roll2 === 1) {
        const player = gameData.players[gameData.index];
        const oldScore = gameData.score[gameData.index];

        gameData.score[gameData.index] = 0;
        showCurrentScore();
        switchPlayer();

        const nextPlayer = gameData.players[gameData.index];
        result.textContent =
            `${player} rolled 1 + 1! ${oldScore} → 0. ${nextPlayer}'s turn.`;
    }

    else if (gameData.roll1 === 1 || gameData.roll2 === 1) {
        switchPlayer();

        result.textContent =
            `${currentPlayer} rolled a 1. ${result.textContent}`;
    }

    else {
        gameData.score[gameData.index] += gameData.rollSum;
        showCurrentScore();

        result.textContent =
            `${currentPlayer} rolled ${gameData.roll1} + ${gameData.roll2} = ${gameData.rollSum}`;

        checkWinningCondition();
    }
}

    function checkWinningCondition() {
        const currentPlayer = gameData.players[gameData.index];
        const currentScore = gameData.score[gameData.index];

        if (currentScore > gameData.gameEnd) {
            cheerSound.play();

            result.textContent =
                `${currentPlayer} wins with ${currentScore} points!`;

            rollText.textContent = 'Play again';
            pass.disabled = true;
        } else {
            rollText.textContent = 'Roll again';
            pass.disabled = false;
        }

        roll.disabled = false;
        roll.focus();
    }

    function switchPlayer() {
        if (gameData.index === 0) {
            gameData.index = 1;
        } else {
            gameData.index = 0;
        }

        setUpTurn();
    }

    function showCurrentScore() {
        document.querySelector('#player1s').textContent = gameData.score[0];
        document.querySelector('#player2s').textContent = gameData.score[1];
    }
})();