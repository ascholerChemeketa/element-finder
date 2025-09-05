//static file analysis of HTML files to find elements matching a CSS selector

// Where to look for HTML files
const folderPath = '../pretext/examples/sample-article/out/'
// CSS selector to look for
const selector = '.para + *';
// Whether to report parent elements
const listParents = true;

const fs = require('fs');
const cheerio = require('cheerio');

fs.readdir(folderPath, (err, files) => {
    if (err) {
        console.error('Error reading the folder:', err);
        return;
    }

    const matchMap = new Map();
    const parentSet = new Set();
    files.filter(file => file.endsWith('.html')).forEach(file => {
        const filePath = `${folderPath}/${file}`;
        let isFirstMatch = true;

        const htmlContent = fs.readFileSync(filePath, 'utf8');
        const $ = cheerio.load(htmlContent);
        const selection = $(selector);

        selection.each((index, element) => {
            const el = $(element);
            const matchString = elementDescription(el);
            const parent = el.parent();
            const parentMatchString = elementDescription(parent);

            if (!matchMap.has(matchString)) {
                matchMap.set(matchString, new Set());
            }

            if (matchMap.has(matchString)) {
                if (isFirstMatch) {
                    console.log(filePath);
                    isFirstMatch = false;
                }
                if (listParents) {
                    console.log(`  ${matchString} in ${parentMatchString}`);
                } else {
                    console.log(`  ${matchString}`);
                }
            }

            matchMap.get(matchString).add(parentMatchString);
            parentSet.add(parentMatchString);
        });
    });

    const sortedMatches = Array.from(matchMap.keys()).sort();
    console.log('\n\nUnique Matches:');
    sortedMatches.forEach(match => {
        console.log(`${match} in:`);
        for (const parent of matchMap.get(match)) {
            console.log(`  ${parent}`);
        }
    });

    if (listParents) {
        const sortedParents = Array.from(parentSet).sort();
        console.log('\n\nUnique Parents:');
        sortedParents.forEach(match => {
            console.log(`${match}`);
        });
    }
});

function elementDescription(element) {
    const name = element.prop('nodeName');
    const classes = element.attr('class');
    let description = `${name}`;
    if (classes) {
        description += ` (`;
        for (const className of classes.split(' ')) {
            description += `.${className}`;
        }
        description += `)`;
    }
    return description;
}