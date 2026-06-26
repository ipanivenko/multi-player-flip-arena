export function CreateEl(tag, props = {}, ...children) {
  const node = document.createElement(tag);

  Object.entries(props).forEach(([key, value]) => {
    if (key === "class") node.className = value;
    else if (key === "id") node.id = value;
    else if (key in node) node[key] = value;
    else node.setAttribute(key, value);
  });

  children.forEach(child => {
    if (typeof child === "string") {
      node.appendChild(document.createTextNode(child));
    } else if (child) {
      node.appendChild(child);
    }
  });

  return node;
}
