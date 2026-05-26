let hs = localStorage.getItem("score") || 0;

if(document.getElementById("highscore")){
    document.getElementById("highscore").innerText = hs;
}