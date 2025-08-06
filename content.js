// SVG constants
const leetcodeSVG = `
   <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="2 2 26 26" id="leetcode">
    <path fill="#B3B1B0" d="M22 14.355c0-.742-.564-1.346-1.26-1.346H10.676c-.696 0-1.26.604-1.26 1.346s.563 1.346 1.26 1.346H20.74c.696.001 1.26-.603 1.26-1.346z"></path>
    <path fill="#E7A41F" d="m3.482 18.187 4.313 4.361c.973.979 2.318 1.452 3.803 1.452 1.485 0 2.83-.512 3.805-1.494l2.588-2.637c.51-.514.492-1.365-.039-1.9-.531-.535-1.375-.553-1.884-.039l-2.676 2.607c-.462.467-1.102.662-1.809.662s-1.346-.195-1.81-.662l-4.298-4.363c-.463-.467-.696-1.15-.696-1.863 0-.713.233-1.357.696-1.824l4.285-4.38c.463-.467 1.116-.645 1.822-.645s1.346.195 1.809.662l2.676 2.606c.51.515 1.354.497 1.885-.038.531-.536.549-1.387.039-1.901l-2.588-2.636a4.994 4.994 0 0 0-2.392-1.33l-.034-.007 2.447-2.503c.512-.514.494-1.366-.037-1.901-.531-.535-1.376-.552-1.887-.038l-10.018 10.1C2.509 11.458 2 12.813 2 14.311c0 1.498.509 2.896 1.482 3.876z"></path>
    <path fill="#070706" d="M8.115 22.814a2.109 2.109 0 0 1-.474-.361c-1.327-1.333-2.66-2.66-3.984-3.997-1.989-2.008-2.302-4.937-.786-7.32a6 6 0 0 1 .839-1.004L13.333.489c.625-.626 1.498-.652 2.079-.067.56.563.527 1.455-.078 2.066-.769.776-1.539 1.55-2.309 2.325-.041.122-.14.2-.225.287-.863.876-1.75 1.729-2.601 2.618-.111.116-.262.186-.372.305-1.423 1.423-2.863 2.83-4.266 4.272-1.135 1.167-1.097 2.938.068 4.127 1.308 1.336 2.639 2.65 3.961 3.974.067.067.136.132.204.198.468.303.474 1.25.183 1.671-.321.465-.74.75-1.333.728-.199-.006-.363-.086-.529-.179z"></path>
  </svg>
`;

const gfgSVG = `
   <svg id="GFG" xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 59.077 29.539">
    <path
      id="Path_402"
      d="M193.664,1471.966H169.257a9.748,9.748,0,0,1,17.129-5.146l3.55-3.57a14.77,14.77,0,0,0-25.724,8.716h-.085a14.77,14.77,0,0,0-25.724-8.716l3.55,3.57a9.748,9.748,0,0,1,17.129,5.146H134.674q-.043.565-.044,1.141a14.771,14.771,0,0,0,29.149,3.383h.778a14.769,14.769,0,0,0,29.149-3.383Q193.708,1472.531,193.664,1471.966ZM149.4,1482.855a9.749,9.749,0,0,1-9.151-6.385h18.3A9.75,9.75,0,0,1,149.4,1482.855Zm29.538,0a9.75,9.75,0,0,1-9.152-6.385h18.3A9.75,9.75,0,0,1,178.939,1482.855Z"
      transform="translate(-134.631 -1458.338)"
      fill="#2f8d46"
    ></path>
  </svg>
`;

// Simple similarity by common words
function similarity(a, b) {
  const setA = new Set(a.toLowerCase().split(/\W+/));
  const setB = new Set(b.toLowerCase().split(/\W+/));
  let match = 0;
  setA.forEach((word) => {
    if (setB.has(word)) match++;
  });
  return match / Math.max(setA.size, setB.size);
}

function getBestMatch(name, problemLinks) {
  let bestKey = null;
  let bestScore = 0;
  for (const key of Object.keys(problemLinks)) {
    const score = similarity(name, key);
    if (score > bestScore) {
      bestScore = score;
      bestKey = key;
    }
  }
  // Only return if match score is reasonably high
  return bestScore >= 0.4 ? problemLinks[bestKey] : null;
}

function createLinkIcon(href, svg) {
  return `
  <a href="${href}" target="_blank" rel="noreferrer" style="display: flex; align-items: center; justify-content: center; line-height: 1;">
      ${svg}
    </a> 
  `;
}

function createProblemCell(problem) {
  const parts = [];
  if (problem.leetcode)
    parts.push(createLinkIcon(problem.leetcode, leetcodeSVG));
  if (problem.gfg) parts.push(createLinkIcon(problem.gfg, gfgSVG));

  if (parts.length === 2) {
    return `
      <div style="display: flex; align-items: center; justify-content: center; gap: 8px;">
        ${parts[0]}
        <span style="color: #666;">/</span>
        ${parts[1]}
      </div>
    `;
  }
  return parts[0] || "";
}

async function injectJs(rows) {
  const { problemLinks } = await import(chrome.runtime.getURL("problems.js"));
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const problemName = row.children[1]?.innerText.trim();
    const targetTd = row.children[5];
    if (!problemName || !targetTd || problemName == "Practice") continue;

    const problem = getBestMatch(problemName, problemLinks);
    if (!problem) continue;
    if (targetTd.innerText != "Practice")
      targetTd.innerHTML = createProblemCell(problem);
  }
}

const tableObserver = setInterval(() => {
  const rows = document.querySelectorAll(".table-auto tr");
  if (rows.length > 0) {
    clearInterval(tableObserver);
    injectJs(rows);
  }
}, 500);
