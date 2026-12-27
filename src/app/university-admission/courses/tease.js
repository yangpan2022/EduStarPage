/* What a visitor who has not registered sees, in both finders: the first results clear, the rest blurred,
   and the register message. The blurred ones are real courses, so the server only ever sends a few
   (GUEST_ROWS in public/api/courses.php): anyone can switch a blur off. */
export const CLEAR = 2;

/** @param {string[]} cards results as list items @param {string} panel the register message */
export const tease = (cards, panel) => cards.slice(0, CLEAR).join("") + `<li class="lock${cards.length > CLEAR ? " over" : ""}"><div class="lock-in">${panel}</div></li>` + cards.slice(CLEAR).map((c) => c.replace("<li", '<li class="dim" inert aria-hidden="true"')).join("");
