const fs = require('fs');

const html = fs.readFileSync('C:/Users/admin/.gemini/antigravity/brain/36bc5f30-e70a-4123-a0d2-a97732aa1bfa/project_407_live.html', 'utf8');

const pData = html.indexOf('<script id="__NEXT_DATA__"');
const pDataEnd = html.indexOf('</script>', pData);
const jsonStr = html.substring(pData + '<script id="__NEXT_DATA__" type="application/json">'.length, pDataEnd);
const data = JSON.parse(jsonStr);

console.log('Page Props keys:', Object.keys(data.props.pageProps));
if (data.props.pageProps.projectData) {
  console.log('Project Data:', JSON.stringify(data.props.pageProps.projectData, null, 2));
} else {
  // Check any other keys
  for (const k of Object.keys(data.props.pageProps)) {
    if (k !== '__ni18n_server__') console.log(k, typeof data.props.pageProps[k]);
  }
}

