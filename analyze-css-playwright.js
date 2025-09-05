//dynamic file analysis of HTML files to find elements matching a CSS selector

// Where to look for HTML files
const folderPath = '../pretext/examples/sample-article/out/'
// CSS selector to look for
const selector = '.para + *';

import fs from 'fs';
import playwright from 'playwright';

const browser = await playwright.chromium.launch();
const page = await browser.newPage();

fs.readdir(folderPath, async (err, files) => {
    if (err) {
        console.error('Error reading the folder:', err);
        return;
    }

    for (const file of files.filter(file => file.endsWith('.html'))) {
        const filePath = `${folderPath}/${file}`;
        console.log(filePath);

        const htmlContent = fs.readFileSync(filePath, 'utf8');
        await page.setContent(htmlContent);

        let matches = await page.locator(selector).all();
        for (const match of matches) {
            let result = await match.evaluate((el) => {
                function elementDescription(element) {
                    const name = element.nodeName;
                    const classes = element.classList;
                    let description = `${name}`;
                    if (classes) {
                        description += ` (`;
                        for (const className of classes) {
                            description += `.${className}`;
                        }
                        description += `)`;
                    }
                    return description;
                }
                const matchString = elementDescription(el);
                const parent = el.parentElement;
                const parentMatchString = elementDescription(parent);

                const topMargin = getComputedStyle(el).marginTop;
                if (topMargin != '0px') {
                    return `${matchString} In: ${parentMatchString}`;
                }
                return null;
            });
            if (result) {
                console.log(result);
            }
        }
    }

    const sortedMatches = Array.from(matchSet).sort();
    console.log('\n\nUnique Matches:');
    sortedMatches.forEach(match => {
        console.log(`${match}`);
    });

    const sortedParents = Array.from(parentSet).sort();
    console.log('\n\nUnique Parents:');
    sortedParents.forEach(match => {
        console.log(`${match}`);
    });
});