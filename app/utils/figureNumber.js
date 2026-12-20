/* Position of an image among the post's figures. A table captioned "Figure 1: …" counts as one too. */
export function figureNumber(figure) {
  return [...document.querySelectorAll('.prose-figure, .table-scroll')]
    .filter(el => el.matches('.prose-figure') || /^Figure \d/.test(el.nextElementSibling?.textContent.trim() ?? ''))
    .indexOf(figure) + 1
}
