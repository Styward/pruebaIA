class GameException extends Error {
    constructor(message) {
        super(message);
        this.name = "GameException";
    }
}

class Snake {
    constructor(size, canvasWidth, canvasHeight) {
        this.size = size;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.reset();
    }
    reset() {
        this.body = [
            { x: Math.floor(this.canvasWidth / 2 / this.size), y: Math.floor(this.canvasHeight / 2 / this.size) }
        ];
        this.direction = 'right';
        this.grow = false;
    }
    setDirection(newDir) {
        const opposites = { left: 'right', right: 'left', up: 'down', down: 'up' };
        if (newDir !== opposites[this.direction]) {
            this.direction = newDir;
        }
    }
    move() {
        const head = { ...this.body[0] };
        switch (this.direction) {
            case 'right': head.x += 1; break;
            case 'left': head.x -= 1; break;
            case 'up': head.y -= 1; break;
            case 'down': head.y += 1; break;
        }
        this.body.unshift(head);
        if (!this.grow) {
            this.body.pop();
        } else {
            this.grow = false;
        }
    }
    checkCollision() {
        const head = this.body[0];
        // Wall collision
        if (
            head.x < 0 || head.x >= this.canvasWidth / this.size ||
            head.y < 0 || head.y >= this.canvasHeight / this.size
        ) {
            throw new GameException("Snake hit the wall!");
        }
        // Self collision
        for (let i = 1; i < this.body.length; i++) {
            if (head.x === this.body[i].x && head.y === this.body[i].y) {
                throw new GameException("Snake hit itself!");
            }
        }
    }
    eat(food) {
        const head = this.body[0];
        if (head.x === food.position.x && head.y === food.position.y) {
            this.grow = true;
            return true;
        }
        return false;
    }
}

class Food {
    constructor(size, canvasWidth, canvasHeight) {
        this.size = size;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.position = this.randomPosition();
    }
    randomPosition() {
        return {
            x: Math.floor(Math.random() * (this.canvasWidth / this.size)),
            y: Math.floor(Math.random() * (this.canvasHeight / this.size))
        };
    }
    respawn(snakeBody) {
        let newPos;
        do {
            newPos = this.randomPosition();
        } while (snakeBody.some(segment => segment.x === newPos.x && segment.y === newPos.y));
        this.position = newPos;
    }
}

class Game {
    constructor(canvasId, scoreId, restartBtnId, gameOverMsgId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.scoreElem = document.getElementById(scoreId);
        this.restartBtn = document.getElementById(restartBtnId);
        this.gameOverMsg = document.getElementById(gameOverMsgId);
        this.size = 20;
        this.initGame();
        this.initControls();
        this.loop = this.loop.bind(this);
        this.loop();
    }
    initGame() {
        this.snake = new Snake(this.size, this.canvas.width, this.canvas.height);
        this.food = new Food(this.size, this.canvas.width, this.canvas.height);
        this.score = 0;
        this.running = true;
        this.updateScore();
        this.hideGameOver();
    }
    initControls() {
        document.addEventListener('keydown', (e) => {
            switch (e.key) {
                case 'ArrowUp': this.snake.setDirection('up'); break;
                case 'ArrowDown': this.snake.setDirection('down'); break;
                case 'ArrowLeft': this.snake.setDirection('left'); break;
                case 'ArrowRight': this.snake.setDirection('right'); break;
            }
        });
        this.restartBtn.addEventListener('click', () => {
            this.initGame();
            this.loop();
        });
    }
    drawNeonRect(x, y, color) {
        this.ctx.save();
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 20;
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, this.size, this.size);
        this.ctx.restore();
    }
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        // Draw snake
        for (let i = 0; i < this.snake.body.length; i++) {
            this.drawNeonRect(
                this.snake.body[i].x * this.size,
                this.snake.body[i].y * this.size,
                i === 0 ? '#39ff14' : '#00e6f6'
            );
        }
        // Draw food
        this.drawNeonRect(
            this.food.position.x * this.size,
            this.food.position.y * this.size,
            '#ff00c8'
        );
    }
    updateScore() {
        this.scoreElem.textContent = `Score: ${this.score}`;
    }
    loop() {
        if (!this.running) return;
        try {
            this.snake.move();
            this.snake.checkCollision();
            if (this.snake.eat(this.food)) {
                this.score++;
                this.updateScore();
                this.food.respawn(this.snake.body);
            }
            this.draw();
            setTimeout(this.loop, 100);
        } catch (e) {
            if (e instanceof GameException) {
                this.running = false;
                this.showGameOver(`${e.message}<br>Score: ${this.score}`);
            } else {
                throw e;
            }
        }
    }
    showGameOver(msg) {
        this.gameOverMsg.innerHTML = msg + '<br><span style="font-size:0.7em;">Presiona "Reiniciar Juego" para jugar de nuevo.</span>';
        this.gameOverMsg.style.display = 'flex';
    }
    hideGameOver() {
        this.gameOverMsg.style.display = 'none';
    }
}

window.onload = () => {
    new Game('gameCanvas', 'score', 'restartBtn', 'gameOverMsg');
};
