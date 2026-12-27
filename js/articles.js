const articles = [
['Le pouvoir des bonnes habitudes','Les grands changements viennent de petits gestes répétés.','Choisissez une seule habitude à la fois.','Commencez par deux minutes par jour.','Associez-la à un moment fixe, comme le café du matin.'],
['Enseignants communautaires : les oubliés de l’école congolaise','En République du Congo, les enseignants communautaires soutiennent l’école au prix de lourds sacrifices, alors que leurs bourses se font attendre.'],
['La littérature congolaise : une voix au-delà des frontières','De la tradition orale aux grands romans : sept auteurs pour découvrir la littérature de la République du Congo. Malonga Tchicaya Lopes Loutard Dongala Sony Labou Tansi Mabanckou'],
['La révolte : une liberté qui se paie','Dire non à l’injustice peut libérer, mais aussi exposer au danger. De René Maran à Victor Hugo. Maran Hugo Batouala']
];
window.DEMO = { 'La révolte : une liberté qui se paie': { cat: 'Littérature', img: 'https://unsplash.com/photos/ZyniVuEhxVk/download?force=true&w=1000', url: 'articles/la-revolte.html' }, 'La littérature congolaise : une voix au-delà des frontières': { cat: 'Littérature', img: 'https://unsplash.com/photos/9T346Ij4kGk/download?force=true&w=1000', url: 'articles/litterature-congolaise.html' }, 'Enseignants communautaires : les oubliés de l’école congolaise': { cat: 'Travail', img: 'https://unsplash.com/photos/2dy2TibmRr8/download?force=true&w=1000', url: 'articles/enseignants-communautaires.html' } };
// Cartes, listes et blog : ouvrir la bonne page pour les articles qui ont leur adresse
addEventListener('click', e => {
  const bloc = e.target.closest('.post, .mini, ol li');
  const titre = bloc && (bloc.querySelector('h3, a')?.textContent || '').trim();
  const fiche = titre && window.DEMO[titre];
  if (!fiche) return;
  e.preventDefault(); e.stopImmediatePropagation();
  location.href = (location.pathname.includes('/pages/') ? '../' : '') + fiche.url;
}, true);
