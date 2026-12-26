const money = new Intl.NumberFormat("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Colombo" });
const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Colombo" });

export const formatMoney = (amount: number, currency = "LKR") => `${currency} ${money.format(amount)}`;
export const formatDay = (iso: string) => day.format(new Date(iso));
export const formatDateTime = (iso: string) => `${formatDay(iso)}, ${time.format(new Date(iso))}`;

/** 100010001001 -> 1000 1000 1001 */
export const formatAccount = (number: string) => number.replace(/(\d{4})(?=\d)/g, "$1 ");
