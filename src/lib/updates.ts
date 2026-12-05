// Connect this adapter only to documented APIs/RSS feeds whose terms permit automated checks.
export async function checkSourceUpdates() {
  return { checked: 0, newChapters: 0, message: "No authorized release feeds configured." };
}
