const { Storage } = require('@google-cloud/storage');
const storage = new Storage();

exports.onFileUpload = async (event) => {
    console.log("Cloud Storage trigger fired");
    console.log(`Bucket: ${event.bucket}`);
    console.log(`File: ${event.name}`);
    console.log(`Content Type: ${event.contentType}`);
    console.log(`Size: ${event.size} bytes`);

    try {
        const file = storage.bucket(event.bucket).file(event.name);
        const data = await file.download();
        const text = data.toString('utf-8');
        const lines = text.trim().split('\n');

        const header = lines[0].split(',');
        const genreIndex = header.indexOf('genre');
        if (genreIndex === -1) {
            console.log("No 'genre' column found.");
            return;
        }

        const genres = {};
        for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(',');
            const genre = cols[genreIndex].trim();
            if (genre) genres[genre] = (genres[genre] || 0) + 1;
        }

        console.log(`Number of rows: ${lines.length - 1}`);
        console.log(`Distinct genres: ${Object.keys(genres)}`);
        console.log("Genre histogram:");
        for (const [g, c] of Object.entries(genres)) {
            console.log(`${g}: ${'*'.repeat(c)}`);
        }

        const mostFreq = Object.entries(genres).sort((a,b) => b[1]-a[1])[0];
        if (mostFreq) {
            console.log(`Most frequent genre: ${mostFreq[0]} (${mostFreq[1]} books)`);
        }
    }
    catch (err) {
        console.error("Error reading file:", err);
    }
};