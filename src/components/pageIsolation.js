/**
 * Keeps the page behind the open blocking sheets out of reach of the keyboard and screen readers.
 *
 * The sheet library sets aria-hidden on every child of body that is not the direct parent of the sheet. We render the
 * sheet inside .mx-page, so that hides the sheet itself. Here the ancestors of the sheet lose that aria-hidden and the
 * rest of the page around it becomes inert and hidden instead. Children of body are left alone: Mendix pop-ups that open
 * above the sheet are there. The library's own focus trap stays off (initialFocusRef false), as it blocks clicks in them.
 *
 * Several sheets can be open at once, one opened from another: only the last one opened can be used.
 */
const sheets = [];
/** The blocked elements, each with the aria-hidden it had. */
const blocked = [];

function unblock() {
    blocked.splice(0).forEach(([element, ariaHidden]) => {
        element.removeAttribute("inert");
        if (ariaHidden === null) {
            element.removeAttribute("aria-hidden");
        } else {
            element.setAttribute("aria-hidden", ariaHidden);
        }
    });
}

function block(element) {
    blocked.push([element, element.getAttribute("aria-hidden")]);
    element.setAttribute("inert", "");
    element.setAttribute("aria-hidden", "true");
}

function blockAround(root) {
    for (let node = root; node.parentElement && node !== document.body; node = node.parentElement) {
        node.removeAttribute("aria-hidden");
        if (node.parentElement !== document.body) {
            Array.from(node.parentElement.children)
                .filter(sibling => sibling !== node && !sibling.hasAttribute("inert"))
                .forEach(block);
        }
    }
}

function topSheet() {
    return sheets[sheets.length - 1];
}

function focusSheet(root) {
    const overlay = root.querySelector("[data-rsbs-overlay]");
    if (overlay) {
        // No focus ring around the whole sheet; the theme gives one to every element with keyboard focus.
        overlay.style.outline = "none";
        overlay.focus({ preventScroll: true });
    }
}

/**
 * A tap leaves no focus style on the button that opened the sheet, so for it the element is only the place where Tab and
 * a screen reader go on. With the keyboard it gets the focus itself.
 */
function returnFocus({ element, visible }) {
    if (element.isConnected) {
        element.focus({ preventScroll: true });
        if (!visible) {
            element.blur();
        }
    }
}

function update() {
    unblock();
    const top = topSheet();
    // A sheet that is still opening blocks nothing yet, and neither does a sheet below it.
    if (top && top.root) {
        blockAround(top.root);
    }
}

/** The sheet starts to open. */
export function sheetOpening(sheet) {
    if (!sheets.includes(sheet)) {
        sheet.root = null;
        sheet.previousFocus = null;
        sheets.push(sheet);
        update();
    }
}

/**
 * The sheet is open, with `root` as its outer element: it gets the focus when it is the top one, unless a Mendix pop-up
 * was opened above it in the meantime.
 */
export function sheetOpened(sheet, root) {
    if (!sheets.includes(sheet) || !root) {
        return;
    }
    const active = document.activeElement;
    sheet.root = root;
    update();
    const inPopup = active && active.closest(".modal-dialog");
    if (topSheet() === sheet && !root.contains(active) && !inPopup) {
        sheet.previousFocus = active && { element: active, visible: active.matches(":focus-visible") };
        focusSheet(root);
    }
}

/**
 * The sheet closes or leaves the page: the focus goes back to where it was, else to the sheet below, unless it is
 * somewhere else by now.
 */
export function sheetClosed(sheet) {
    const index = sheets.indexOf(sheet);
    if (index < 0) {
        return;
    }
    const active = document.activeElement;
    const focusIsFree = !active || active === document.body || (sheet.root && sheet.root.contains(active));
    sheets.splice(index, 1);
    update();
    if (focusIsFree) {
        const below = topSheet();
        if (sheet.previousFocus) {
            returnFocus(sheet.previousFocus);
        }
        if (below && below.root && !below.root.contains(document.activeElement)) {
            focusSheet(below.root);
        }
    }
    sheet.root = null;
    sheet.previousFocus = null;
}
