/* Every lesson, as data. Three kinds of step:
     read : text plus a board (marks = squares, arrows = "from+to")
     tap  : tap all the squares listed in `tap`
     ask  : pick an answer; `a` is the index of the right one
     move : `line` alternates your move and the reply. An entry can be a list of
            equally good moves; "#" means any checkmate. `ok` lists other first
            moves that are just as good and finish the step straight away.
   After editing, run: node tests/check-lessons.js */
const LESSONS = [
{ id:'loose-pieces', part:'See the board', title:'Loose pieces', take:'Before every move, look for pieces that nobody is protecting: theirs to win, yours to save.', steps:[
  { fen:'r2q1rk1/pp3ppp/2n5/2b5/6b1/2N2N2/PPP1BPPP/R4RK1 w - - 0 1', marks:['c6'], arrows:['b7c6'],
    say:'A piece is <b>loose</b> when no teammate could recapture on its square. The marked knight is not loose: the pawn on b7 guards it.' },
  { fen:'r2q1rk1/pp3ppp/2n5/2b5/6b1/2N2N2/PPP1BPPP/R4RK1 w - - 0 1', tap:['c5','g4'],
    say:'Two black pieces here are loose. Ignore the pawns and tap both.', hint:'Knights, rooks and the queen are all covered. That leaves the bishops.',
    done:'Both bishops are loose. Loose pieces are where most tactics begin.' },
  { fen:'r4rk1/pp3ppp/2p5/3bb3/8/2P5/PP1Q1PPP/R3R1K1 w - - 0 1', line:['Rxe5'],
    say:'You are White. You can capture either bishop, but only one is free. Take it.', hint:'The pawn on c6 guards one of them.',
    no:{Qxd5:'The c6 pawn takes back, and you have swapped a queen (9) for a bishop (3).'},
    done:'A whole bishop for nothing. As a guide: pawn 1, knight 3, bishop 3, rook 5, queen 9.' },
  { fen:'r4rk1/ppp2ppp/3q4/8/3N4/8/PPP2PPP/R1Q2RK1 w - - 0 1', tap:['d4'],
    say:'Now look at your own side. Which white piece is both attacked and loose?', hint:'Follow the black queen down its file.',
    done:'The knight. The queen also eyes h2, but your king protects that pawn.' },
  { fen:'r4rk1/ppp2ppp/3q4/8/3N4/8/PPP2PPP/R1Q2RK1 w - - 0 1', line:['Rd1'], ok:['c3','Nf3','Nf5','Qd1','Nb3','Qe3','Ne2','Nb5','Qd2'],
    say:'Save the knight. Move it somewhere safe, or guard it.', hint:'Your rook can guard it from d1. A pawn can do it from c3.', nudge:'Black can still win a piece after that.',
    done:'Saved. You can always move, guard, block, or capture the attacker.' }
]},
{ id:'fair-trades', part:'See the board', title:'Counting a trade', take:'Count attackers and defenders, then add up what each side loses. Start with your cheapest piece.', steps:[
  { fen:'6k1/pp3ppp/4pn2/3p4/8/1BN5/PP3PPP/6K1 w - - 0 1', marks:['d5'], arrows:['c3d5','b3d5'],
    say:'You attack d5 twice, with the knight and the bishop. Before capturing, count who would recapture.' },
  { fen:'6k1/pp3ppp/4pn2/3p4/8/1BN5/PP3PPP/6K1 w - - 0 1', marks:['d5'], ask:['Capture on d5','Leave it'], a:1,
    say:'Black defends d5 with the e6 pawn and the f6 knight. Two attackers, two defenders. Is capturing a good idea?',
    done:'Leave it. You would give up a knight and a bishop (6) for two pawns (2).' },
  { fen:'6k1/pp3ppp/5n2/3p4/8/1BN5/PP3PPP/6K1 w - - 0 1', line:['Nxd5','Nxd5','Bxd5'], ok:['Bxd5'],
    say:'Now the e6 pawn has gone. Two attackers against one defender. Win the pawn.', hint:'Capture on d5, then recapture.',
    done:'Once the captures are over, you have each lost one piece and you are a pawn ahead.' },
  { fen:'3r2k1/pp3ppp/8/3p4/8/8/PP1R1PPP/3R2K1 w - - 0 1', ask:['Capture on d5','Leave it'], a:0, marks:['d5'],
    say:'Two rooks attack the pawn and one rook defends it. What now?',
    done:'Capture. Rook takes, rook takes, rook takes: rooks are swapped and the pawn is yours.' }
]},
{ id:'checks-captures-threats', part:'See the board', title:'Checks, captures, threats', take:'On every turn, for both sides: look at checks, then captures, then threats.', steps:[
  { fen:'2r3k1/pp3p1p/8/8/8/8/PPP2PPP/3Q2K1 w - - 0 1', marks:['g8'],
    say:'Strong players do not look at every move. They look at <b>forcing</b> moves first, because the opponent has few replies: checks, then captures, then threats.' },
  { fen:'2r3k1/pp3p1p/8/8/8/8/PPP2PPP/3Q2K1 w - - 0 1', tap:['d8','g4'],
    say:'Your queen can give check from two squares. Tap both.', hint:'One is on the back rank. The other is on the open g-file.',
    done:'Found them all. Now decide which one actually helps.' },
  { fen:'2r3k1/pp3p1p/8/8/8/8/PPP2PPP/3Q2K1 w - - 0 1', line:['Qg4+','Kf8','Qxc8+'],
    say:'One check loses the queen. The other wins a rook. Play it, then finish the job.', hint:'From g4 the queen looks in two directions.',
    no:{'Qd8+':'The rook on c8 simply takes your queen.'}, done:'The check forced the king to move, so Black had no time to save the rook.' },
  { fen:'r1b2rk1/ppp2ppp/2n5/3q4/8/3B1N2/PPP2PPP/R2Q1RK1 b - - 0 1', flip:true, ask:['Nothing, it is safe','Bishop takes h7, with check'], a:1, arrows:['d3h7','d1d5'],
    say:'You are Black, and it is White’s turn next. What is White threatening?',
    done:'After Bxh7+ your king must deal with the check, and the white queen then takes yours on d5. Ask what they threaten before you move.' }
]},
{ id:'forks', part:'Tactics', title:'Forks', take:'One piece, two targets. Your opponent can only save one.', steps:[
  { fen:'r3k3/ppN2ppp/8/8/8/8/PPP2PPP/4K3 b - - 0 1', marks:['c7'], arrows:['c7e8','c7a8'],
    say:'A <b>fork</b> attacks two things at once. This knight checks the king and hits the rook. The king must move, so the rook falls.' },
  { fen:'r3k2r/ppp2ppp/8/3N4/8/8/PPP2PPP/R3K2R w - - 0 1', line:['Nxc7+','Kd7','Nxa8'],
    say:'Your turn. Fork the king and a rook, then collect.', hint:'Look at the loose pawn on c7.', done:'A knight fork with check is the most common tactic you will meet.' },
  { fen:'r5k1/pppq1p1p/6p1/8/4N3/8/PPP2PPP/R5K1 w - - 0 1', line:['Nf6+','Kg7','Nxd7'],
    say:'Find a square where the knight hits both king and queen.', hint:'The advance of the g-pawn left a hole on f6.', done:'Knights land on holes: squares that enemy pawns can no longer guard.' },
  { fen:'r4rk1/ppp2ppp/2n1b3/8/3PP3/5N2/PP3PPP/R4RK1 w - - 0 1', line:['d5'],
    say:'Even a pawn can fork. Attack two pieces with one step.', hint:'The knight and bishop sit side by side, one square apart.', done:'Black cannot save both. The e4 pawn guards d5, so the fork is safe.' }
]},
{ id:'pins', part:'Tactics', title:'Pins', take:'A pinned piece cannot move freely. Attack it again, and do not trust it as a defender.', steps:[
  { fen:'r3k2r/1pp2ppp/2n5/pB6/3P4/8/PPP2PPP/R3K2R w - - 0 1', marks:['c6'], arrows:['b5e8'],
    say:'The knight on c6 is <b>pinned</b>. If it moved, your bishop would attack the king, so it may not move at all.' },
  { fen:'r3k2r/1pp2ppp/2n5/pB6/3P4/8/PPP2PPP/R3K2R w - - 0 1', line:['d5'],
    say:'A piece that cannot run is an easy target. Attack it with something cheap.', hint:'Use the d-pawn.', no:{'Bxc6+':'That is only an even swap. You can win the knight outright.'},
    done:'The knight is stuck and the pawn will take it next.' },
  { fen:'r3k2r/p2q1ppp/8/8/P7/3B4/1PP2PPP/R4RK1 w - - 0 1', line:['Bb5'],
    say:'Now make a pin yourself. The black queen and king share a diagonal.', hint:'Your a4 pawn guards b5.', done:'The queen can only move along the pin. Black will lose it for a bishop.' },
  { fen:'5rk1/pp2qpp1/2p4n/8/8/6Q1/PPP2PPP/2B2RK1 w - - 0 1', arrows:['g3g8'], line:['Bxh6'],
    say:'The g7 pawn seems to guard the knight on h6. But your queen pins that pawn to the king. Take advantage.', hint:'If gxh6 is illegal, the knight is loose.', done:'A pinned defender is no defender.' }
]},
{ id:'skewers', part:'Tactics', title:'Skewers', take:'A skewer is a pin in reverse: the big piece is in front, and the prize is behind it.', steps:[
  { fen:'4q3/5p2/8/4k3/8/8/5PPP/4R1K1 b - - 0 1', arrows:['e1e8'], marks:['e5'],
    say:'In a <b>skewer</b>, the more valuable piece stands in front. The king has to step aside, and the queen behind it is lost.' },
  { fen:'4q3/5p2/8/4k3/8/8/5PPP/R5K1 w - - 0 1', line:['Re1+','Kf6','Rxe8'],
    say:'King and queen on one file. Skewer them, then take the prize.', hint:'Rooks work along files. Reach the e-file.', done:'Look for this whenever a king and queen line up.' },
  { fen:'r5k1/p4ppp/8/3q4/8/8/PPP1BPPP/R4RK1 w - - 0 1', line:['Bf3','Qd8','Bxa8'],
    say:'It works on diagonals too. The black queen and the a8 rook are lined up.', hint:'Place your bishop where the g2 pawn guards it.', done:'Black guarded the rook, yet you still win a rook (5) for a bishop (3).' }
]},
{ id:'discovered-attacks', part:'Tactics', title:'Discovered attacks', take:'When one piece moves off a line, the piece behind it wakes up. Two threats, one move.', steps:[
  { fen:'r4rk1/ppp2ppp/8/8/3q4/3B4/PPP2PPP/3Q1RK1 w - - 0 1', arrows:['d1d4'], marks:['d3'],
    say:'Your queen would attack the black queen, but your own bishop is in the way. When it moves, the attack is <b>discovered</b>.' },
  { fen:'r4rk1/ppp2ppp/8/8/3q4/3B4/PPP2PPP/3Q1RK1 w - - 0 1', line:['Bxh7+','Kxh7','Qxd4'],
    say:'Move the bishop so that Black has no time to save the queen.', hint:'Move it with check.', nudge:'Good idea, but Black gets time to swap or save the queen. Make the bishop move forcing.', done:'You gave a bishop (3) and won a queen (9) and a pawn (1).' },
  { fen:'r3k3/pp3ppp/8/1q6/4N3/8/PPP2PPP/4R1K1 w - - 0 1', line:['Nc3+','Kf8','Nxb5'], ok:['Nd6+'],
    say:'Here the discovered attack is a check from the rook. Your knight can go anywhere, so choose the most useful square.', hint:'Where could the knight attack the queen?', nudge:'That is check, but the knight could be hitting the queen as well.', done:'Discovered check gives the moving piece a free turn. It is one of the strongest moves in chess.' }
]},
{ id:'remove-the-defender', part:'Tactics', title:'Remove the defender', take:'If one piece is holding everything together, take that piece first.', steps:[
  { fen:'r4rk1/ppp2ppp/2n5/1B2b3/8/2P5/PP3PPP/R3R1K1 w - - 0 1', arrows:['e1e5','c6e5'], marks:['c6'],
    say:'Your rook attacks the bishop on e5, but the knight on c6 defends it. So ask: can I get rid of the knight?' },
  { fen:'r4rk1/ppp2ppp/2n5/1B2b3/8/2P5/PP3PPP/R3R1K1 w - - 0 1', line:['Bxc6','bxc6','Rxe5'],
    say:'Remove the defender, then take what it was guarding.', hint:'Your bishop can take the knight.', no:{Rxe5:'The knight takes back. Deal with the knight first.'}, done:'You swapped a bishop for a knight and won a second piece for free.' },
  { fen:'r4rk1/pppb1ppp/1q3n2/6B1/7Q/2PB4/PP3PPP/R5K1 w - - 0 1', line:['Bxf6','gxf6','Qxh7#'],
    say:'You would love to play queen takes h7. The f6 knight is the only thing stopping you.', hint:'Capture the knight with the g5 bishop.', done:'Mate. Black could have avoided it by not recapturing, but then you are simply a knight ahead.' }
]},
{ id:'back-rank', part:'Checkmate', title:'The back rank', take:'A king behind its own pawns can be mated by one rook. Give yours an escape square.', steps:[
  { fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', marks:['f7','g7','h7'], say:'Black’s pawns protect the king, but they also trap it. Any safe check along the back rank is mate.' },
  { fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', line:['Rd8#'], say:'Checkmate in one move.', hint:'Go to the end of the d-file.', nudge:'There is a checkmate available.', done:'Checkmate. The king’s own pawns block f7, g7 and h7.' },
  { fen:'r2r2k1/pp3ppp/q7/8/8/8/PP1Q1PPP/3R2K1 w - - 0 1', line:['Qxd8+','Rxd8','Rxd8#'], say:'Checkmate in two. The back rank has two defenders, so be bold.', hint:'You have two attackers on d8. Your queen can go first.', nudge:'Look for a check that forces Black to recapture.', done:'A queen is a fair price for a king.' },
  { fen:'3r2k1/5ppp/8/8/8/1P6/P1R2PPP/6K1 w - - 0 1', arrows:['d8d1'], line:['h3'], ok:['h4','g3','g4','f3','f4','Kf1','Rc1'], say:'Now the danger is yours. Black threatens Rd1 mate. Stop it.', hint:'Move a pawn in front of your king to make an exit, such as h3.', nudge:'Black can still give mate, or win your rook.', done:'Safe. A quiet move like h3 often prevents disaster ten moves later.' }
]},
{ id:'four-move-mate', part:'Checkmate', title:'The four-move mate', take:'In the opening, f7 and f2 are the weakest squares: only the king guards them.', steps:[
  { fen:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1', arrows:['h5f7','c4f7'], line:['Qxf7#'], say:'Many beginners will try this on you. White’s queen and bishop both aim at f7. Finish it.', hint:'The queen captures. The bishop protects it.', nudge:'There is a checkmate available.', done:'The king cannot take the queen because the bishop guards it.' },
  { fen:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 1', flip:true, line:['g6'], ok:['Qe7','Qf6','Nh6'], say:'Now you are Black, one move earlier. Defend f7.', hint:'Block the queen with a pawn, or guard f7 with your own queen.', no:{Nf6:'This attacks the queen, but Qxf7 is mate first.',d5:'That stops the mate, but gives away a pawn.'}, nudge:'White still has Qxf7 mate, or wins material.', done:'Stopped. White’s early queen is now a target, and you gain time by attacking it.' },
  { fen:'r1bqkbnr/pppp1p1p/2n3p1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 0 1', flip:true, line:['Nf6'], ok:['Nh6','Qe7','Qf6','f5','f6'], no:{d5:'That stops the mate, but gives away a pawn.'}, say:'White retreats, but aims at f7 again. Defend once more, and develop a piece if you can.', hint:'A knight can block the f-file.', nudge:'Check f7 again: is it still mate, or is something lost?', done:'f7 is safe. Most players choose Nf6, because it blocks and develops in one move.' }
]},
{ id:'rook-ladder', part:'Checkmate', title:'The rook ladder', take:'One rook fences off a rank while the other gives check. Take turns until the edge.', steps:[
  { fen:'8/8/4k3/R7/1R6/8/8/6K1 w - - 0 1', arrows:['a5h5'], say:'Winning positions still need finishing. The a5 rook is a <b>fence</b>: the king cannot cross the fifth rank.' },
  { fen:'8/8/4k3/R7/1R6/8/8/6K1 w - - 0 1', line:['Rb6+','Kf7','Ra7+','Kf8','Rb8#'], say:'Climb the ladder. The rear rook jumps past the fence and gives check. Three moves to mate.', hint:'Always move the rook that is further behind.', nudge:'That lets the king out. Leave the fence in place and check with the other rook.', done:'It works the same way with a queen and a rook.' },
  { fen:'8/8/1k6/R7/6R1/8/8/6K1 w - - 0 1', arrows:['b6a5'], line:['Rh5'], ok:['Rgg5','Rag5','Rf5','Re5'], say:'The king attacks your rook. Keep the fence on the fifth rank, but move out of reach.', hint:'Slide along the same rank, far away.', nudge:'Keep a rook on the fifth rank, well away from the king.', done:'The fence still stands, and the ladder can go on.' }
]},
{ id:'queen-mate', part:'Checkmate', title:'King and queen', take:'Box the king in, bring your own king, and always leave a legal move until it is mate.', steps:[
  { fen:'k7/2Q5/8/8/8/8/8/6K1 b - - 0 1', ask:['Checkmate','Stalemate'], a:1, say:'Black to move. The king is not in check, and it has no legal move. What is this?', done:'Stalemate, so the game is a draw and White has thrown away the win. Watch for it whenever the enemy king is alone.' },
  { fen:'8/8/8/3k4/8/8/8/K5Q1 w - - 0 1', marks:['c3','e3','b4','f4','b6','f6','c7','e7'], line:['Qe3'], ok:['Qb6'], say:'To shrink the box, put the queen <b>a knight’s jump</b> away from the king. Those squares are marked. Reach one.', hint:'Your queen can slide down the diagonal to e3.', nudge:'Aim for one of the marked squares.', done:'Now copy the king’s moves and the box keeps shrinking until it reaches the edge.' },
  { fen:'5k2/3Q4/8/5K2/8/8/8/8 w - - 0 1', line:[['Kf6','Kg6'],'Kg8','#'], say:'The king is trapped on the edge. The queen cannot mate alone, so bring your king, then mate.', hint:'Step up to f6. The queen then mates right beside the enemy king.', nudge:'Leave the queen where it is and bring the king closer.', done:'Queen boxes, king supports, queen mates.' },
  { fen:'7k/8/6K1/8/8/8/Q7/8 w - - 0 1', line:['#'], say:'Mate in one. Be careful: a move that is not check may be stalemate.', hint:'Give check along the eighth rank or the h-file.', nudge:'There is a checkmate available.', done:'Always give check on the last move, and make sure it is mate.' }
]},
{ id:'opening-moves', part:'Start and finish', title:'The first five moves', take:'Take the centre, bring out knights and bishops, castle. Then think about attacking.', steps:[
  { fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', marks:['d4','e4','d5','e5'], line:['e4'], ok:['d4'], say:'Openings have three aims: centre, development, king safety. Start with the centre. Move a pawn onto a marked square.', hint:'Push the king’s pawn or the queen’s pawn two squares.', nudge:'Playable, but a pawn on e4 or d4 claims the centre and frees a bishop too.', done:'Your pawn holds the centre, and your pieces can come out behind it.' },
  { fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1', line:['Nf3'], say:'Bring out a knight, and attack something at the same time.', hint:'Which knight move hits the e5 pawn?', nudge:'Look for the knight move that attacks e5.', done:'Development with a threat. Black has to respond.' },
  { fen:'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 1', line:['Bc4'], ok:['Bb5'], say:'Black guards the pawn. Now give your king’s bishop an active square.', hint:'On c4 it looks at f7. On b5 it bothers the knight.', nudge:'Choose an active square for the bishop on f1: c4 or b5.', done:'Look at your king: nothing stands between it and the rook now.' },
  { fen:'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1', line:['O-O'], say:'Tuck the king away and bring the rook into play, in one move.', hint:'Castle: move the king two squares to g1.', nudge:'Reasonable, but practise castling here: king from e1 to g1.', done:'Centre, two pieces out, king safe. That is a healthy opening.' },
  { fen:'rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1', line:['Nc3'], say:'Black has brought the queen out early. Show why that is risky: develop and attack it.', hint:'Which knight can hit d5?', nudge:'Find a developing move that attacks the queen.', done:'The queen must move again, and you have gained a free turn.' }
]},
{ id:'pawn-endings', part:'Start and finish', title:'Turning a pawn into a queen', take:'In the endgame the king is a fighter. Walk it in front of the pawn.', steps:[
  { fen:'8/8/8/P3k3/8/8/8/6K1 w - - 0 1', marks:['a5','d5','d8','a8'], ask:['Black catches it','The pawn gets through'], a:1, say:'Draw a square from the pawn to its last rank: the marks are its corners. If the king cannot step inside on its turn, the pawn is free. You push first. Can Black catch it?', done:'It gets through. As you push, the square shrinks, and the king stays outside it.' },
  { fen:'8/8/8/P3k3/8/8/8/6K1 w - - 0 1', line:['a6','Kd6','a7','Kc7','a8=Q'], say:'Prove it. Run to the end.', hint:'Just keep pushing.', nudge:'No time for that. Black’s king will catch the pawn.', done:'A new queen, and a won game.' },
  { fen:'4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', line:['Kd6'], ok:['Kf6'], say:'When the kings fight, yours should lead and the pawn should follow. Step aside so the pawn can advance, but stay on the sixth rank.', hint:'Go to d6 or f6.', nudge:'Do not retreat. Stay on the sixth rank.', done:'With your king on the sixth rank ahead of the pawn, this always wins, except with a pawn on the a- or h-file.' },
  { fen:'3k4/8/3K4/4P3/8/8/8/8 w - - 0 1', line:['e6','Ke8','e7','Kf7','Kd7'], say:'Finish it. Push twice, then escort the pawn.', hint:'Push the pawn to e7, then guard e8 with your king.', nudge:'Push the pawn while your king guards its path.', done:'Black cannot stop the pawn from becoming a queen on e8.' }
]}
];
if (typeof module !== 'undefined') module.exports = LESSONS;
