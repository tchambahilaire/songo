// =============================================
// JEU DE SONGO - REGLES COMPLETES
// 70 graines (5/trou) - Sens alterne
// Case 1 protegee, case 7 interdite 1-2
// Si case 7 contrainte → graines a l'adversaire
// 13+ : saut case depart + seulement camp adverse
// Capture 2-4 + chaine (case 1 incluse OK)
// Solidarite 7+, interdit vider camp adverse
// Fin : 40+, -10, solidarite impossible
// Gagnant = 40+ graines
// =============================================

var NB_TROUS = 14;
var GRAINES_INIT = 5;
var plateauJeu = [];
var capturesJ1 = 0;
var capturesJ2 = 0;
var tourQuiJoue = 1;
var partieFinie = false;

// --- Case 1 a 7 ---
// J1 (SUD) : case 1 = trou 6, case 7 = trou 0
// J2 (NORD): case 1 = trou 7, case 7 = trou 13
function trouVersCase(trou){ if(trou<=6) return 7-trou; else return trou-6; }

function trousJoueur(no){ var l=[],i; if(no===1) for(i=0;i<7;i++) l.push(i); else for(i=7;i<14;i++) l.push(i); return l; }
function trousAdversaire(no){ return trousJoueur(no===1?2:1); }
function case1Adversaire(no){ return no===1?7:0; }
function case7Joueur(no){ return no===1?0:13; }
function aGraines(no){ var c=trousJoueur(no),i; for(i=0;i<c.length;i++){ if(plateauJeu[c[i]]>0) return true; } return false; }
function coupsBruts(no){ var c=trousJoueur(no),p=[],i; for(i=0;i<c.length;i++){ if(plateauJeu[c[i]]>0) p.push(c[i]); } return p; }

function trouSuivant(trou,no){
    var dansMonCamp = (no===1 && trou>=0 && trou<=6) || (no===2 && trou>=7 && trou<=13);
    if(dansMonCamp){ if(trou===0) return 7; return trou-1; }
    else { if(trou===13) return 6; return trou+1; }
}

function trouPrecedent(trou,no){
    var dansMonCamp = (no===1 && trou>=0 && trou<=6) || (no===2 && trou>=7 && trou<=13);
    if(dansMonCamp){ if(trou===6) return 13; return trou+1; }
    else { if(trou===7) return 0; return trou-1; }
}

function compterGrainesDonnees(trou,no){
    var copie=[],k; for(k=0;k<NB_TROUS;k++) copie[k]=plateauJeu[k];
    var gr=copie[trou]; copie[trou]=0; var pos=trou,adv=trousAdversaire(no);
    var sauter=gr>=13, tourFait=false;
    while(gr>0){
        pos=trouSuivant(pos,no); if(sauter&&pos===trou) continue;
        copie[pos]++; gr--; if(sauter&&pos===trou) tourFait=true;
        if(sauter&&tourFait){
            var estAdv=false; for(var a=0;a<adv.length;a++){ if(adv[a]===pos) estAdv=true; }
            if(!estAdv&&gr>0){ pos=no===1?6:13; copie[pos]++; gr--;
                while(gr>0){ pos=no===1?(pos+1>13?7:pos+1):(pos-1<0?6:pos-1); copie[pos]++; gr--; }
            }
        }
    }
    var total=0,i; for(i=0;i<adv.length;i++) total+=copie[adv[i]]; return total;
}

function videCampAdverse(trou,no){
    var copie=[],k; for(k=0;k<NB_TROUS;k++) copie[k]=plateauJeu[k];
    var gr=copie[trou]; copie[trou]=0; var pos=trou,adv=trousAdversaire(no);
    var sauter=gr>=13, tourFait=false;
    while(gr>0){
        pos=trouSuivant(pos,no); if(sauter&&pos===trou) continue;
        copie[pos]++; gr--; if(sauter&&pos===trou) tourFait=true;
        if(sauter&&tourFait){ if(!adv.includes(pos)&&gr>0){ pos=no===1?6:13; copie[pos]++; gr--;
            while(gr>0){ pos=no===1?(pos+1>13?7:pos+1):(pos-1<0?6:pos-1); copie[pos]++; gr--; } }
        }
    }
    for(var i=0;i<adv.length;i++){ if(copie[adv[i]]>0) return false; } return true;
}

function estDansCamp(trou,no){ var c=trousJoueur(no),i; for(i=0;i<c.length;i++){ if(c[i]===trou) return true; } return false; }

function coupsValides(no){
    var bruts=coupsBruts(no); if(bruts.length===0) return [];
    var adv=no===1?2:1, case7=case7Joueur(no), valides=[], i;
    for(i=0;i<bruts.length;i++){
        var t=bruts[i]; if(videCampAdverse(t,no)) continue;
        var d=compterGrainesDonnees(t,no); if(t===case7&&(d===1||d===2)) continue;
        valides.push(t);
    }
    if(valides.length===0) return bruts;
    if(!aGraines(adv)){
        var solidaires=[],j; for(j=0;j<valides.length;j++){ if(compterGrainesDonnees(valides[j],no)>=7) solidaires.push(valides[j]); }
        if(solidaires.length>0) return solidaires;
        var max=0; for(j=0;j<valides.length;j++){ var dd=compterGrainesDonnees(valides[j],no); if(dd>max) max=dd; }
        var maxSol=[]; for(j=0;j<valides.length;j++){ if(compterGrainesDonnees(valides[j],no)===max) maxSol.push(valides[j]); }
        return maxSol;
    }
    return valides;
}

function solidariteImpossible(no){ var adv=no===1?2:1; if(aGraines(adv)) return false; var v=coupsValides(no),i; for(i=0;i<v.length;i++){ if(compterGrainesDonnees(v[i],no)>0) return false; } return true; }

// ========== JOUER UN COUP ==========
function jouer(position){
    if(partieFinie) return;
    var autorises=coupsValides(tourQuiJoue), i, ok=false;
    for(i=0;i<autorises.length;i++){ if(autorises[i]===position) ok=true; }
    if(!ok) return;

    var joueurActuel=tourQuiJoue, autre=joueurActuel===1?2:1;
    var case1Adv=case1Adversaire(joueurActuel), case7=case7Joueur(joueurActuel);
    var advCamp=trousAdversaire(joueurActuel);
    var grainesEnMain=plateauJeu[position]; plateauJeu[position]=0;
    var posDepart=position, posCourante=position;
    var sauter=grainesEnMain>=13, nbTours=0, dernierTrou=-1;

    // --- CASE 7 CONTRAINTE ---
    if(position===case7 && autorises.length===1){
        var nbDonne=compterGrainesDonnees(position,joueurActuel);
        if(nbDonne===1 || nbDonne===2){
            if(joueurActuel===1) capturesJ2+=grainesEnMain; else capturesJ1+=grainesEnMain;
            tourQuiJoue=autre; afficher(); return;
        }
    }

    // --- DISTRIBUTION ---
    while(grainesEnMain>0){
        posCourante=trouSuivant(posCourante,joueurActuel);
        if(sauter&&posCourante===posDepart) continue;
        plateauJeu[posCourante]++; grainesEnMain--; dernierTrou=posCourante;
        if(sauter&&posCourante===posDepart) nbTours++;
        if(sauter&&nbTours>=1){
            var estAdv=false; for(var a=0;a<advCamp.length;a++){ if(advCamp[a]===posCourante) estAdv=true; }
            if(!estAdv&&grainesEnMain>0){ posCourante=joueurActuel===1?6:13; plateauJeu[posCourante]++; grainesEnMain--; dernierTrou=posCourante;
                while(grainesEnMain>0){ posCourante=joueurActuel===1?(posCourante+1>13?7:posCourante+1):(posCourante-1<0?6:posCourante-1); plateauJeu[posCourante]++; grainesEnMain--; dernierTrou=posCourante; }
            }
        }
    }

    // --- INTERDIT VIDER CAMP ADVERSE ---
    var videAdv=true; for(i=0;i<advCamp.length;i++){ if(plateauJeu[advCamp[i]]>0) videAdv=false; }
    if(videAdv){
        if(!aGraines(1)||!aGraines(2)){ var c1=trousJoueur(1),c2=trousJoueur(2); for(i=0;i<c1.length;i++){ capturesJ1+=plateauJeu[c1[i]]; plateauJeu[c1[i]]=0; } for(i=0;i<c2.length;i++){ capturesJ2+=plateauJeu[c2[i]]; plateauJeu[c2[i]]=0; } partieFinie=true; }
        else { tourQuiJoue=autre; }
        afficher(); return;
    }

    // --- CAPTURE ---
    var chezAdv=false; for(i=0;i<advCamp.length;i++){ if(advCamp[i]===dernierTrou) chezAdv=true; }
    if(chezAdv){
        if(dernierTrou===case1Adv&&nbTours>=1){ plateauJeu[dernierTrou]--; if(joueurActuel===1) capturesJ1++; else capturesJ2++; }
        else if(dernierTrou!==case1Adv){
            var nb=plateauJeu[dernierTrou];
            if(nb>=2&&nb<=4){ plateauJeu[dernierTrou]=0; if(joueurActuel===1) capturesJ1+=nb; else capturesJ2+=nb;
                var prev=dernierTrou;
                while(true){ prev=trouPrecedent(prev,joueurActuel); var encoreAdv=false; for(i=0;i<advCamp.length;i++){ if(advCamp[i]===prev) encoreAdv=true; } if(!encoreAdv) break;
                    var nbPrev=plateauJeu[prev]; if(nbPrev>=2&&nbPrev<=4){ plateauJeu[prev]=0; if(joueurActuel===1) capturesJ1+=nbPrev; else capturesJ2+=nbPrev; } else break; }
            }
        }
    }

    // --- FIN ---
    var totalPlateau=0; for(i=0;i<NB_TROUS;i++) totalPlateau+=plateauJeu[i];
    if(!aGraines(1)||!aGraines(2)||solidariteImpossible(tourQuiJoue)||totalPlateau<10||capturesJ1>=40||capturesJ2>=40){
        var c1=trousJoueur(1),c2=trousJoueur(2); for(i=0;i<c1.length;i++){ capturesJ1+=plateauJeu[c1[i]]; plateauJeu[c1[i]]=0; } for(i=0;i<c2.length;i++){ capturesJ2+=plateauJeu[c2[i]]; plateauJeu[c2[i]]=0; } partieFinie=true;
    } else { tourQuiJoue=autre; }
    afficher();
}

// ========== AFFICHAGE ==========
function afficher(){
    document.getElementById('score1').textContent='Captures : '+capturesJ1;
    document.getElementById('score2').textContent='Captures : '+capturesJ2;
    var p1=document.getElementById('panneau1'),p2=document.getElementById('panneau2');
    p1.classList.remove('actif');p2.classList.remove('actif');
    if(!partieFinie){ if(tourQuiJoue===1) p1.classList.add('actif'); else p2.classList.add('actif'); }
    var m=document.getElementById('zoneMessage'); m.classList.remove('tour-j1','tour-j2','alerte','gagne');
    if(partieFinie){
        if(capturesJ1>=40) m.textContent='Joueur 1 gagne ! ('+capturesJ1+' graines)';
        else if(capturesJ2>=40) m.textContent='Joueur 2 gagne ! ('+capturesJ2+' graines)';
        else m.textContent='Match nul ! ('+capturesJ1+' vs '+capturesJ2+')';
        m.classList.add('gagne');
    } else {
        if(solidariteImpossible(tourQuiJoue)){ m.textContent='Solidarite impossible - Partie terminee'; m.classList.add('alerte'); }
        else if(!aGraines(tourQuiJoue===1?2:1)){ m.textContent='Joueur '+tourQuiJoue+' DOIT donner au moins 7 graines !'; m.classList.add('alerte'); }
        else if(tourQuiJoue===1){ m.textContent='C\'est au Joueur 1 de jouer'; m.classList.add('tour-j1'); }
        else { m.textContent='C\'est au Joueur 2 de jouer'; m.classList.add('tour-j2'); }
    }
    var autorises=[]; if(!partieFinie) autorises=coupsValides(tourQuiJoue);
    var haut=document.getElementById('rangeeHaut'),bas=document.getElementById('rangeeBas'),t;
    haut.innerHTML=''; for(t=7;t<14;t++) haut.appendChild(creerTrou(t,2,autorises));
    bas.innerHTML=''; for(t=0;t<7;t++) bas.appendChild(creerTrou(t,1,autorises));
}

function creerTrou(index,proprio,autorises){
    var elt=document.createElement('div'); elt.className='trou '+(proprio===1?'zone-j1':'zone-j2');
    var case1Adv=(proprio===2)?0:((proprio===1)?-1:7);
    if(index===case1Adv) elt.classList.add('case-protegee');
    var ok=false,i; for(i=0;i<autorises.length;i++){ if(autorises[i]===index) ok=true; }
    if(ok&&tourQuiJoue===proprio){ elt.classList.add('jouable'); elt.onclick=function(){jouer(index)}; }
    else elt.classList.add('bloque');
    var conteneur=document.createElement('div'); conteneur.className='graines';
    var nb=plateauJeu[index],max=nb<30?nb:30; for(i=0;i<max;i++){ var g=document.createElement('div'); g.className='une-graine'; conteneur.appendChild(g); }
    elt.appendChild(conteneur);
    if(nb>30){ var b=document.createElement('div'); b.className='badge-nb'; b.textContent=nb; elt.appendChild(b); }
    var n=document.createElement('div'); n.className='numero-case'; n.textContent='C'+trouVersCase(index); elt.appendChild(n);
    return elt;
}

function recommencer(){ var i; plateauJeu=[]; for(i=0;i<NB_TROUS;i++) plateauJeu[i]=GRAINES_INIT; capturesJ1=0;capturesJ2=0;tourQuiJoue=1;partieFinie=false; afficher(); }
recommencer();
