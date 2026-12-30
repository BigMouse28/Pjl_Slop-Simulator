// Satu siklus 24 jam game berlangsung 30 menit bermain aktif.
export const DAY_DURATION = 1800;
export const GAME_SECONDS_PER_SECOND = 86400 / DAY_DURATION;
export const gameHour = (start, seconds) => start + seconds * 24 / DAY_DURATION;
export function dailyArrivals(random = Math.random) {
    const count = 4 + Math.floor(random() * 5);
    // Pembagian bobot memberi campuran jeda pendek dan waktu kosong yang panjang.
    const weights = Array.from({ length: count + 1 }, () => .03 + random() ** 3);
    const free = DAY_DURATION - 120 - (count - 1) * 30;
    const total = weights.reduce((sum, value) => sum + value, 0);
    let time = 60;
    return weights.slice(0, count).map((weight, index) => {
        time += weight / total * free + (index ? 30 : 0);
        return time;
    });
}
export class DayCycle {
    constructor(game) {
        this.game = game;
        game.dayCycle = this;
        this.nextWeather = 0;
        this.weather = 'cerah';
    }
    start(saved = null) {
        const game = this.game;
        this.templates = game.R.map(train => ({
            jenis: train.jenis, arah: train.arah, no: train.no, nama: train.nama,
        }));
        this.day = 0;
        this.dayEnd = DAY_DURATION;
        this.nextWeather = 0;
        game.jamDari = seconds => gameHour(game.S.jam, seconds);
        this.previousHour = game.jamT - 1e-7;
        game.akhirBagian = () => {
            if (!game.jalan || game.t < this.dayEnd || game.telp || game.perintah !== 'buka')
                return;
            if (game.R.length && game.R.every(train => train.f.lewat))
                game.selesai();
        };
        const cycle = saved?.dailyCycle;
        if (cycle) {
            Object.assign(this, { day: cycle.day, dayEnd: cycle.dayEnd, weather: cycle.weather, nextWeather: cycle.nextWeather });
            game.R = cycle.trains;
            this.previousHour = game.jamT;
        }
        else if (!saved) {
            game.R = [];
            this.scheduleDay(0);
        }
        game.mg = game.mg.filter(event => {
            const train = game.R.find(train => train.no === event.r.no);
            if (!train)
                return false;
            event.r = train;
            return true;
        });
        game.papas = [];
        this.update();
        game.dunia.tulisJadwal(game.jendela(), game.jam);
    }
    scheduleDay(day) {
        const game = this.game;
        dailyArrivals().forEach((arrival, index) => {
            const template = this.templates[Math.floor(Math.random() * this.templates.length)];
            const time = day * DAY_DURATION + arrival;
            game.R.push({
                ...template, id: `daily-${day}-${index}-${Date.now()}`, t: time, telat: 0,
                jamTulis: game.jamTulis(game.jamDari(time)), f: {},
                n: { telepon: 0, tutup: 0, buka: 0, sikap: game.S.oto ? 1 : 0, catat: 0 },
            });
        });
    }
    serialize() {
        return {
            day: this.day, dayEnd: this.dayEnd, weather: this.weather, nextWeather: this.nextWeather,
            trains: this.game.R.map(({ k, ...train }) => ({
                ...train, f: train.f.lewat ? { ...train.f, radio: true, genta: true, selesai: true } : train.f,
            })),
        };
    }
    update() {
        const game = this.game;
        if (!game.S || !game.jalan)
            return;
        const day = Math.floor(game.t / DAY_DURATION);
        if (game.coba && day > this.day) {
            this.day = day;
            this.dayEnd = (day + 1) * DAY_DURATION;
            this.scheduleDay(day);
            game.dunia.tulisJadwal(game.jendela(), game.jam);
        }
        const now = game.jamT;
        for (let date = Math.floor(this.previousHour / 24); date <= Math.floor(now / 24); date++) {
            for (const hour of [4, 12, 15, 18, 19]) {
                const time = date * 24 + hour;
                if (this.previousHour < time && time <= now)
                    game.suara.adzan();
            }
        }
        this.previousHour = now;
        if (game.t >= this.nextWeather) {
            const options = ['cerah', 'panas', 'mendung', 'hujan'].filter(weather => weather !== this.weather);
            this.weather = options[Math.floor(Math.random() * options.length)];
            this.nextWeather = game.t + 90 + Math.random() * 180;
        }
        game.langit.tuju(this.weather === 'panas' ? 'cerah' : this.weather);
    }
}
