export default function PhotoCreditsPage() {
  const credits = [
    { title: "Rila Monastery courtyard (Dashboard)", author: "Laurens R. Krol", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/", source: "https://commons.wikimedia.org/wiki/File:2016-07-31_Bulgaria,_Rila_Monastery_DSC_9184_DxO_2.jpg" },
    { title: "Manastir Rakovica, unutrašnjost crkve i ikonostas (Dashboard)", author: "Pavle Marjanović", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/", source: "https://commons.wikimedia.org/wiki/File:Manastir_Rakovica,_unutra%C5%A1njost_crkve_i_ikonostas.jpg" },
    { title: "Rila Monastery Sunrise", author: "Brianagervat", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/", source: "https://commons.wikimedia.org/wiki/File:Rila_Monastery_Sunrise.jpg" },
    { title: "ChurchInterior", author: "Farquhar82", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", source: "https://commons.wikimedia.org/wiki/File:ChurchInterior.jpg" },
    { title: "Censer in the Church of the Transfiguration, Brus", author: "Bis-Serjetà?", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", source: "https://commons.wikimedia.org/wiki/File:Censer_in_the_Church_of_the_Transfiguration,_Brus.jpg" },
    { title: "Candles in ortodox church", author: "Biso", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/", source: "https://commons.wikimedia.org/wiki/File:Candles_in_ortodox_church.jpg" },
  ];
  return <main className="mx-auto max-w-3xl px-6 py-16">
    <h1 className="text-3xl font-bold">Photo credits</h1>
    <p className="mt-4">Homepage background photographs are darkened and cropped for display.</p>
    <ul className="mt-8 space-y-6">
      {credits.map(item => <li key={item.source}>
        <a className="font-semibold underline" href={item.source} target="_blank" rel="noopener noreferrer">{item.title}</a>
        <p>Author: {item.author} · <a className="underline" href={item.licenseUrl} target="_blank" rel="noopener noreferrer">{item.license}</a></p>
      </li>)}
    </ul>
  </main>;
}
