export function enumbertoEmail(enumber) {
    if (typeof enumber !== "string") return null;
    const m = /^[Ee]\/(\d{2})\/(\d{3})$/.exec(enumber.trim());
    if (!m) return null;
    const [, xx, yyy] = m;
    return `e${xx}${yyy}@eng.pdn.ac.lk`;
}