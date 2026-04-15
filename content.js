// content.js - Extracts design tokens from the page

function extractDesignValues() {
  const elements = document.body.querySelectorAll('*');
  const colors = new Set();
  const fonts = new Set();

  const rgbToHex = (rgb) => {
    const match = rgb.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!match) return null;
    const r = parseInt(match[1]).toString(16).padStart(2, '0');
    const g = parseInt(match[2]).toString(16).padStart(2, '0');
    const b = parseInt(match[3]).toString(16).padStart(2, '0');
    return `#${r}${g}${b}`.toUpperCase();
  };

  elements.forEach(el => {
    const style = window.getComputedStyle(el);
    
    // Extract background color
    if (style.backgroundColor && style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.backgroundColor !== 'transparent') {
      const hex = rgbToHex(style.backgroundColor);
      if (hex) colors.add(hex);
    }
    
    // Extract text color
    if (style.color && style.color !== 'rgba(0, 0, 0, 0)' && style.color !== 'transparent') {
      const hex = rgbToHex(style.color);
      if (hex) colors.add(hex);
    }

    // Extract font family
    if (style.fontFamily) {
      const primaryFont = style.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
      if (primaryFont) fonts.add(primaryFont);
    }
  });

  return {
    colors: Array.from(colors).slice(0, 24), // Keep UI clean by limiting
    fonts: Array.from(fonts).slice(0, 6)
  };
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "extractDesign") {
    sendResponse(extractDesignValues());
  }
});
