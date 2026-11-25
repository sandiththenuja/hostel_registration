const MEMBER_BY_ROOM = {
  "101": 3, "102": 3, "103": 4, "104": 4,
  "201": 3, "202": 3, "203": 4, "204": 4,
  "301": 3, "302": 3, "303": 4, "304": 4,
  "401": 3, "402": 3, "403": 4, "404": 4,
};

export const memberCountForRoom = (room) => (room ? MEMBER_BY_ROOM[room] ?? 0 : 0);