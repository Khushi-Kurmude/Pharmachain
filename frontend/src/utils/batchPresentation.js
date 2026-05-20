/**
 * @param {object} batch
 * @returns {{ headline: string, sub?: string } | null}
 */
export function stockDisplay(batch) {
    if (!batch || (batch.remainingStock == null && batch.totalStock == null)) return null;

    const rem = batch.remainingStock;
    const tot = batch.totalStock;

    const headline =
        rem != null
            ? `${Number(rem).toLocaleString()} units remaining`
            : tot != null
              ? `${Number(tot).toLocaleString()} units (total)`
              : null;

    if (!headline) return null;

    const sub =
        rem != null && tot != null ? `${Number(tot).toLocaleString()} units total intake` : undefined;

    return { headline, sub };
}
