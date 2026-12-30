// Satu detik bermain setara dua menit di dunia game.
export const GAME_SECONDS_PER_SECOND = 120;
export const gameHour = (start, seconds) => start + seconds * GAME_SECONDS_PER_SECOND / 3600;
export const randomTrainGap = (random = Math.random) => 35 + random() * 145;

export class DayCycle {
    constructor(game) {
        this.game = game;
        this.nextWeather = 0;
        this.weather = 'cerah';
    }
    start(resuming = false) {
        this.nextWeather = 0;
        const game = this.game;
        // Waktu simulasi kereta tetap memakai detik agar fisika tidak ikut dipercepat.
        game.jamDari = seconds => gameHour(game.S.jam, seconds);
        game.akhirBagian = () => {
            if (!game.jalan || game.telp || game.perintah !== 'buka') return;
            if (!game.R.length || !game.R.every(train => train.f.lewat)) return;
            const lastPass = Math.max(...game.R.map(train => train.f.lewat));
            if (game.t - lastPass > 45) game.selesai();
        };
        if (resuming) { this.update(); return; }
        let arrival = 45 + Math.random() * 55;
        for (const train of game.R) {
            train.t = arrival;
            train.jamTulis = game.jamTulis(game.jamDari(arrival));
            arrival += randomTrainGap() + 65;
        }
        game.papas = [];
        this.update();
        game.dunia.tulisJadwal(game.jendela(), game.jam);
    }
    update() {
        const game = this.game;
        if (!game.S || !game.jalan) return;
        if (game.t >= this.nextWeather) {
            const choices = ['cerah', 'panas', 'mendung', 'hujan'];
            const options = choices.filter(weather => weather !== this.weather);
            this.weather = options[Math.floor(Math.random() * options.length)];
            this.nextWeather = game.t + 45 + Math.random() * 90;
        }
        game.langit.tuju(this.weather === 'panas' ? 'cerah' : this.weather);
    }
}
