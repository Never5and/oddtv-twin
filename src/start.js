layout();home();
// Shared episode links open the preview first. Never auto-start the timer.
const episodeLink=new URLSearchParams(location.search).get('ep');
if(/^\d{1,3}$/.test(episodeLink)&&+episodeLink>0&&+episodeLink<=episodes.length){
 numbersPage();
 for(const digit of episodeLink)updateNumber(Number(digit))
}
