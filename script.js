
fetch('./Albums.csv')
    .then(response => response.text())
    .then(data => {
        const lines = data.trim().split('\n');
        lines.shift();

        const albums = {};

        lines.forEach(line => {
            const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
            const id = values[0];
            const albumName = values[1];
            const path = values[2];
            const nom = values[3];
            const dimension = values[4];

            if (!albums[albumName]) {
                albums[albumName] = {
                    cover: null,
                    images: []
                };
            }

            if (nom === 'Couverture') {
                albums[albumName].cover = path;
            }

            if (dimension === 'A' || dimension === 'B' || dimension === 'D') {
                albums[albumName].images.push({
                    id,
                    path,
                    nom,
                    dimension
                });
            }
        });

        renderAlbums(albums);
        updateAlbumCounterByVersion(albums);
    });

// Rendu des albums
function renderAlbums(albums) {
    const container = document.getElementById('albums-container');
    container.innerHTML = '';

    Object.keys(albums).forEach(albumName => {
        const album = albums[albumName];

        const section = document.createElement('section');
        section.className = 'album-section';

        const title = document.createElement('h2');
        title.className = 'album-title';
        title.textContent = albumName;

        const content = document.createElement('div');
        content.className = 'album-content';

        const cover = document.createElement('img');
        cover.className = 'album-cover';
        cover.src = album.cover;

        const rectangle = document.createElement('div');
        rectangle.className = 'album-rectangle';

        const imagesContainer = document.createElement('div');
        imagesContainer.className = 'album-images';

        // Regrouper les images D par nom de version
        const versionsD = {};

        album.images.forEach(imgData => {
            if (imgData.dimension === 'D') {
                if (!versionsD[imgData.nom]) {
                    versionsD[imgData.nom] = [];
                }
                versionsD[imgData.nom].push(imgData);
            }
        });

        // Afficher les images A, B et les groupes D
        const versionsDAffichees = new Set();

        album.images.forEach(imgData => {

            // Dimension D
            if (imgData.dimension === 'D') {
                if (versionsDAffichees.has(imgData.nom)) return;
                versionsDAffichees.add(imgData.nom);

                const block = document.createElement('div');
                block.className = 'album-image-block';

                const name = document.createElement('div');
                name.className = 'image-name';
                name.textContent = imgData.nom;

                const dRectangle = document.createElement('div');
                dRectangle.className = 'image-A album-D';

                versionsD[imgData.nom].forEach(dImg => {
                    const line = document.createElement('div');
                    line.className = 'album-D-line';

                    const img = document.createElement('img');
                    img.src = dImg.path;
                    img.title = dImg.id;

                    const placeholder = document.createElement('div');
                    placeholder.className = 'image-placeholder';
                    placeholder.textContent = '?';
                    placeholder.style.visibility = 'hidden';

                    line.appendChild(img);
                    line.appendChild(placeholder);

                    dRectangle.appendChild(line);
                });

                block.appendChild(name);
                block.appendChild(dRectangle);
                imagesContainer.appendChild(block);

                return;
            }

            // Dimensions A et B (fonctionnement actuel)
            const block = document.createElement('div');
            block.className = 'album-image-block';

            const name = document.createElement('div');
            name.className = 'image-name';
            name.textContent = imgData.nom;

            const img = document.createElement('img');
            img.src = imgData.path;
            img.className = imgData.dimension === 'A' ? 'image-A' : 'image-B';
            img.title = imgData.id;

            const placeholder = document.createElement('div');
            placeholder.className = 'image-placeholder';
            placeholder.textContent = '?';
            placeholder.style.visibility = 'hidden';

            block.appendChild(name);
            block.appendChild(img);
            block.appendChild(placeholder);

            imagesContainer.appendChild(block);
        });

        rectangle.appendChild(imagesContainer);
        content.appendChild(cover);
        content.appendChild(rectangle);

        section.appendChild(title);
        section.appendChild(content);

        container.appendChild(section);
    });
}

// Compteur
function updateAlbumCounterByVersion(albums) {
    const versions = {};

    Object.entries(albums).forEach(([albumName, album]) => {
        album.images.forEach(img => {
            const versionKey = `${albumName}||${img.nom}`;

            if (!versions[versionKey]) {
                versions[versionKey] = true;
            }
        });
    });

    const count = Object.keys(versions).length;

    const counter = document.getElementById('album-counter');
    if (counter) {
        counter.textContent = `Nombre d'albums total : ${count}`;
    }
}
