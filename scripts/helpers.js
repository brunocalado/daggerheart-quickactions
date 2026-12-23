/*!
 * Daggerheart: Quick Actions
 * Copyright (c) 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

/**
 * Shared helpers used across three or more call sites in the module.
 * All helpers must serve at least 3 call sites before being added here.
 */

/**
 * Finds the actor's copy of a compendium item, independent of the table's language.
 * Matches the copy's compendium origin first; falls back to the name the source item has
 * in this world, which covers hand-made copies and items replaced in Configure Moves.
 * The origin comes first because a name is not an identity: the system run in another language,
 * a Babele-translated compendium or a renamed copy all change it, while `_stats.compendiumSource`
 * keeps the compendium UUID. A table of each language's item names would have to list every
 * language; the origin needs none.
 * @param {Actor} actor
 * @param {string} sourceUuid
 * @returns {Item|undefined}
 */
export function findSourcedItem(actor, sourceUuid) {
    if (!actor || !sourceUuid) return undefined;
    const byOrigin = actor.items.find(i => i._stats?.compendiumSource === sourceUuid);
    if (byOrigin) return byOrigin;
    const name = fromUuidSync(sourceUuid)?.name;
    return name ? actor.items.find(i => i.name === name) : undefined;
}

/**
 * Creation data for the copy of an item this module puts on an actor, the same a drop from the
 * compendium produces. A plain `toObject()` leaves `_stats.compendiumSource` empty, and that origin
 * is what still identifies the copy once it is renamed or its compendium is translated: to
 * {@link findSourcedItem}, to the stacks Barter merges, and to Light Sources.
 * @param {Item} item - The item being granted, from a compendium or from the world.
 * @returns {object}
 */
export function grantedItemData(item) {
    return item.inCompendium ? game.items.fromCompendium(item, { clearFolder: true }) : item.toObject();
}

/**
 * Builds the standard chat card HTML wrapper used throughout the module.
 * Provides a consistent header and dark card body.
 *
 * @param {string} title - Text shown in the card header (auto upper-cased via CSS).
 * @param {string} bodyHtml - HTML inserted inside the card body.
 * @param {object} [options={}]
 * @param {string} [options.titleColor="#C9A060"] - Accent color applied to borders and title.
 * @returns {string} Full HTML string ready for use as ChatMessage content.
 */
export function buildChatCard(title, bodyHtml, { titleColor = "#C9A060" } = {}) {
    return `
    <div class="chat-card" style="border: 2px solid ${titleColor}; border-radius: 8px; overflow: hidden;">
        <header class="card-header flexrow" style="background: #191919 !important; padding: 8px; border-bottom: 2px solid ${titleColor};">
            <h3 class="noborder" style="margin: 0; font-weight: bold; color: ${titleColor} !important; font-family: 'Aleo', serif; text-align: center; text-transform: uppercase; letter-spacing: 1px; width: 100%;">${title}</h3>
        </header>
        <div class="card-content" style="background: #141414; padding: 20px; min-height: 120px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;">
            ${bodyHtml}
        </div>
    </div>`;
}
