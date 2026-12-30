\version "2.25.12"
% automatically converted by musicxml2ly from k545.musicxml
\pointAndClickOff

\header {
    title =  "movement1_exposition.mxl"
    composer =  "Music21"
    encodingsoftware =  "music21 v.10.5.3"
    encodingdate =  "2026-12-29"
    }


\layout {
    \context { \Score
        autoBeaming = ##f
        }
    }
PartPOneVoiceOne =  \relative c'' {
    \clef "treble" \time 4/4 \key c \major | % 1
    \stemDown c2 ^ "Allegro" ^ "" \stemDown e4 \stemDown g4 | % 2
    \stemDown b,4. ( \stemDown c16 [ \stemDown d16 ) ] \stemDown c4 r4 | % 3
    \stemDown a'2 \stemDown g4 \stemDown c4 | % 4
    \stemDown g4 \stemDown f8 ( ^\trill [ \stemDown e16 \stemDown f16 )
    ] \stemDown e4 r4 \break | % 5
    \stemDown a,8 [ \stemDown b16 \stemDown c16 ] \stemDown d16 [
    \stemDown e16 \stemDown f16 \stemDown g16 ] \stemDown a16 [
    \stemDown g16 \stemDown f16 \stemDown e16 ] \stemDown d16 [
    \stemDown c16 \stemDown b16 \stemDown a16 ] | % 6
    \stemUp g8 [ \stemUp a16 \stemUp b16 ] \stemDown c16 [ \stemDown d16
    \stemDown e16 \stemDown f16 ] \stemDown g16 [ \stemDown f16
    \stemDown e16 \stemDown d16 ] \stemUp c16 [ \stemUp b16 \stemUp a16
    \stemUp g16 ] | % 7
    \stemUp f8 [ \stemUp g16 \stemUp a16 ] \stemDown b16 [ \stemDown c16
    \stemDown d16 \stemDown e16 ] \stemDown f16 [ \stemDown e16
    \stemDown d16 \stemDown c16 ] \stemUp b16 [ \stemUp a16 \stemUp g16
    \stemUp f16 ] \break | % 8
    \stemUp e8 [ \stemUp f16 \stemUp g16 ] \stemDown a16 [ \stemDown b16
    \stemDown c16 \stemDown d16 ] \stemDown e16 [ \stemDown d16
    \stemDown c16 \stemDown b16 ] \stemUp a16 [ \stemUp g16 \stemUp f16
    \stemUp e16 ] | % 9
    \stemUp d8 [ \stemUp e16 \stemUp f16 ] \stemUp g16 [ \stemUp a16
    \stemUp b16 \stemUp cis16 ] \stemDown d16 [ \stemDown a16 \stemDown
    b16 \stemDown cis16 ] \stemDown d16 [ \stemDown e16 \stemDown f16
    \stemDown g16 ] | \barNumberCheck #10
    \stemDown a16 [ \stemDown b16 \stemDown c16 \stemDown b16 ]
    \stemDown a16 [ \stemDown g16 \stemDown f16 \stemDown e16 ]
    \stemDown f16 [ \stemDown g16 \stemDown a16 \stemDown g16 ]
    \stemDown f16 [ \stemDown e16 \stemDown d16 \stemDown c16 ] \break | % 11
    \stemDown b8 [ \stemDown g'8 ] \stemDown e8 [ \stemDown c8 ]
    \stemDown d8 [ \stemDown g8 ] \stemDown e8 [ \stemDown c8 ] | % 12
    \stemDown d4 \stemDown <b d g>4 \stemUp g4 r4 \bar "|."
    }

PartPOneVoiceTwo =  \relative c' {
    \clef "treble" \time 4/4 \key c \major | % 1
    \stemUp c8 [ \stemUp g'8 \stemUp e8 \stemUp g8 ] \stemUp c,8 [
    \stemUp g'8 \stemUp e8 \stemUp g8 ] | % 2
    \stemUp d8 [ \stemUp g8 \stemUp f8 \stemUp g8 ] \stemUp c,8 [
    \stemUp g'8 \stemUp e8 \stemUp g8 ] | % 3
    \stemUp c,8 [ \stemUp a'8 \stemUp f8 \stemUp a8 ] \stemUp c,8 [
    \stemUp g'8 \stemUp e8 \stemUp g8 ] | % 4
    \stemUp b,8 [ \stemUp g'8 \stemUp d8 \stemUp g8 ] \stemUp c,8 [
    \stemUp g'8 \stemUp e8 \stemUp g8 ] \break | % 5
    \stemUp f4 r4 r4 \clef "bass" \stemDown <f, c'>4 | % 6
    \stemDown <e c'>4 r4 r4 \stemDown <e c'>4 | % 7
    \stemDown <d b'>4 r4 r4 \stemDown <d b'>4 \break | % 8
    \stemDown <c c'>4 r4 r4 \stemDown <c e>4 | % 9
    <f a>1 | \barNumberCheck #10
    \stemDown f4. \stemDown g8 \stemDown a4. \stemDown fis8 \break | % 11
    \stemUp g,16 [ \stemUp b16 \stemUp d16 \stemUp g16 ] \stemUp g,16 [
    \stemUp c16 \stemUp e16 \stemUp g16 ] \stemUp g,16 [ \stemUp b16
    \stemUp d16 \stemUp g16 ] \stemUp g,16 [ \stemUp c16 \stemUp e16
    \stemUp g16 ] | % 12
    \stemUp g,4 \stemDown g'4 \stemUp g,4 r4 \bar "|."
    }


% The score definition
\score {
    <<
        
        \new PianoStaff
        <<
            
            \context Staff = "1" << 
                \mergeDifferentlyDottedOn\mergeDifferentlyHeadedOn
                \context Voice = "PartPOneVoiceOne" {  \PartPOneVoiceOne }
                >> \context Staff = "2" <<
                \mergeDifferentlyDottedOn\mergeDifferentlyHeadedOn
                \context Voice = "PartPOneVoiceTwo" {  \PartPOneVoiceTwo }
                >>
            >>
        
        >>
    \layout {}
    % To create MIDI output, uncomment the following line:
    %  \midi {\tempo 4 = 132 }
    }

