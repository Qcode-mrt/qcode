// Semua produk percetakan dan urutannya di rak.
import kalender from './kalender.js';
import yasin from './yasin.js';
import akikah from './akikah.js';
import { spanduk, promo } from './promo.js';
import { ucapan, kupon, papan } from './kartu.js';
import { idcard, label, ultah } from './acara.js';
export const PRODUK = { kalender, yasin, akikah, spanduk, promo, ucapan, kupon, papan, idcard, label, ultah };
export const RAK = [['Paling dicari', ['kalender', 'yasin', 'akikah', 'spanduk', 'ucapan']], ['Usaha dan toko', ['promo', 'kupon', 'papan']], ['Sekolah dan acara', ['idcard', 'label', 'ultah']]];
