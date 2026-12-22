/** Whether the text font of the site cannot write a character: kana, kanji, and their marks. */
export function isJapanese(character: string): boolean {
  return /[\u3000-\u30FF\u4E00-\u9FFF]/u.test(character)
}
