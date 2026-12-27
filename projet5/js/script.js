const choices = ['pierre', 'feuille', 'ciseaux'];
    const beats = { pierre: 'ciseaux', feuille: 'pierre', ciseaux: 'feuille' };
    const buttons = [...document.querySelectorAll('[data-choice]')];
    const rounds = document.querySelector('#rounds');
    const outcome = document.querySelector('#outcome');
    let scores = { player: 0, computer: 0, draw: 0 };
    let round = 0;
    let rolling = false;
    let timer;
    const icons = { pierre: '✊', feuille: '✋', ciseaux: '✌️' };
    const computerIcon = document.querySelector('#computer-icon');
    const computerLabel = document.querySelector('#computer-label');
    const faceoff = document.querySelector('#faceoff');
    const playerHand = document.querySelector('#player-hand');
    const playerLabel = document.querySelector('#player-label');
    function updateScores() {
      document.querySelector('#player-score').textContent = scores.player;
      document.querySelector('#computer-score').textContent = scores.computer;
      document.querySelector('#draw-score').textContent = scores.draw;
    }
    function play(player) {
      if (rolling || scores.player === 5 || scores.computer === 5) return;
      rolling = true;
      buttons.forEach((button) => { button.disabled = true; });
      faceoff.classList.remove('show');
      playerHand.textContent = icons[player];
      playerLabel.textContent = player.charAt(0).toUpperCase() + player.slice(1);
      computerLabel.textContent = 'L’ordinateur choisit…';
      document.querySelector('#result').textContent = 'Choix en cours…';
      document.querySelector('#versus').textContent = `Ton choix : ${player}`;
      let frame = 0;
      const cycle = () => {
        const gesture = choices[frame % choices.length];
        computerIcon.textContent = icons[gesture];
        frame++;
      };
      cycle();
      timer = setInterval(() => {
        if (frame < 9) { cycle(); return; }
        clearInterval(timer);
        finishRound(player);
      }, 130);
    }
    function finishRound(player) {
      const computer = choices[Math.floor(Math.random() * choices.length)];
      rolling = false;
      faceoff.classList.add('show');
      computerIcon.textContent = icons[computer];
      computerLabel.textContent = computer.charAt(0).toUpperCase() + computer.slice(1);
      const result = player === computer ? 'draw' : beats[player] === computer ? 'player' : 'computer';
      scores[result]++;
      round++;
      const message = result === 'draw' ? 'Égalité' : result === 'player' ? 'Tu gagnes la manche !' : 'L’ordinateur gagne la manche.';
      const matchOver = scores.player === 5 || scores.computer === 5;
      document.querySelector('#result').textContent = matchOver ? (scores.player === 5 ? 'Tu remportes la partie !' : 'L’ordinateur remporte la partie.') : message;
      document.querySelector('#versus').textContent = `Toi · ${player} — Ordinateur · ${computer}${matchOver ? ' · Réinitialise pour rejouer.' : ''}`;
      outcome.classList.remove('flash');
      void outcome.offsetWidth;
      outcome.classList.add('flash');
      const item = document.createElement('li');
      item.textContent = `Manche ${round} · ${player} / ${computer} · ${message}`;
      rounds.prepend(item);
      document.querySelector('#empty').hidden = true;
      buttons.forEach((button) => { button.disabled = matchOver; });
      updateScores();
    }
    buttons.forEach((button) => button.addEventListener('click', () => play(button.dataset.choice)));
    document.querySelector('#reset').addEventListener('click', () => {
      clearInterval(timer);
      rolling = false;
      faceoff.classList.remove('show');
      playerHand.textContent = '❔';
      playerLabel.textContent = 'En attente';
      computerIcon.textContent = '❔';
      computerLabel.textContent = 'En attente de ton geste';
      scores = { player: 0, computer: 0, draw: 0 };
      round = 0;
      rounds.replaceChildren();
      document.querySelector('#empty').hidden = false;
      document.querySelector('#result').textContent = 'À toi de jouer';
      document.querySelector('#versus').textContent = 'Pierre bat ciseaux, ciseaux bat feuille, feuille bat pierre.';
      buttons.forEach((button) => { button.disabled = false; });
      updateScores();
      buttons[0].focus();
    });
