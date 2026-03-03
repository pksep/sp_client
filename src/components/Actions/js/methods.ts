export function formatForTable(actions: any[]): string {
  let paragraf = ``;

  if (actions?.length) {
    actions.forEach((el, inx) => {
      if (inx === 0) return (paragraf += `<p>${el}</p>`);
      paragraf += `<p>* ${el}</p>`;
    });
  }

  return paragraf;
}
