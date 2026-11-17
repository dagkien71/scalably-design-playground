const fs = require('fs');

let body = fs.readFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/live-crawl/live-body.html', 'utf-8');

// Replace class with className
body = body.replace(/\bclass="/g, 'className="');

// Replace style strings with style objects for React or clean them
// style="background-image:url(/_next/static/media/invite-bg.85d45a54.png)"
body = body.replace(/style="background-image:url\([^)]+\)"/g, 'style={{ backgroundImage: `url(${inviteBg})` }}');
body = body.replace(/style="color:\s*transparent;?"/g, 'style={{ color: "transparent" }}');
body = body.replace(/style="position:\s*absolute;\s*height:\s*100%;\s*width:\s*100%;\s*inset:\s*0px;\s*color:\s*transparent;?"/g, 'style={{ position: "absolute", height: "100%", width: "100%", inset: "0px", color: "transparent" }}');
body = body.replace(/style=""/g, '');

// Clean SVG attributes
body = body.replace(/\bfill-rule="/g, 'fillRule="');
body = body.replace(/\bclip-rule="/g, 'clipRule="');
body = body.replace(/\bclip-path="/g, 'clipPath="');
body = body.replace(/\bstroke-linecap="/g, 'strokeLinecap="');
body = body.replace(/\bstroke-linejoin="/g, 'strokeLinejoin="');
body = body.replace(/\bstroke-width="/g, 'strokeWidth="');
body = body.replace(/\bstroke-miterlimit="/g, 'strokeMiterlimit="');

// Fix unescaped HTML entities in titles (like Japanese characters)
// Replace Next.js image URLs with full CDN URLs or local imports
body = body.replace(/src="\/_next\/image\?url=%2F_next%2Fstatic%2Fmedia%2Flogo-trans-without_text[^"]+"/g, 'src={scalablyLogoTrans}');
body = body.replace(/src="\/_next\/image\?url=%2F_next%2Fstatic%2Fmedia%2Flogo[^"]+"/g, 'src={scalablyLogo}');

// Remove Next image srcset
body = body.replace(/srcset="[^"]*"/g, '');

// Self-close tags: input, img
body = body.replace(/<input([^>]*?)>/g, (m, g) => g.endsWith('/') ? m : `<input${g} />`);
body = body.replace(/<img([^>]*?)>/g, (m, g) => g.endsWith('/') ? m : `<img${g} />`);

const componentContent = `import React from 'react'
import inviteBg from '../assets/images/invite-bg.png'
import scalablyLogo from '../assets/images/logo.png'
import scalablyLogoTrans from '../assets/images/logo-trans-without_text.png'
import '../styles/live-exact.css'

export const LiveOriginalHome: React.FC = () => {
  return (
    <div className="w-full text-left">
      ${body}
    </div>
  )
}
export default LiveOriginalHome
`;

fs.writeFileSync('C:/Users/admin/.gemini/antigravity/scratch/scalably-design-playground/src/components/LiveOriginalHome.tsx', componentContent, 'utf-8');
console.log('Generated LiveOriginalHome.tsx successfully!');
