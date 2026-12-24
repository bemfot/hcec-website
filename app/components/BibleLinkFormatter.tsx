"use client";

import React, { useState, useEffect, useRef } from 'react';
import { BookOpen } from 'lucide-react';

const books = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth",
  "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra",
  "Nehemiah", "Esther", "Job", "Psalm", "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon",
  "Isaiah", "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
  "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah",
  "Malachi", "Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians",
  "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians", "1 Thessalonians",
  "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews", "James",
  "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude", "Revelation",
  // French book names to match references like "Jean 3:16"
  "Genèse", "Exode", "Lévitique", "Nombres", "Deutéronome", "Josué", "Juges",
  "1 Samuel", "2 Samuel", "1 Rois", "2 Rois", "1 Chroniques", "2 Chroniques", "Esdras",
  "Néhémie", "Esther", "Job", "Psaumes", "Proverbes", "Ecclésiaste", "Cantique des Cantiques",
  "Ésaïe", "Jérémie", "Lamentations", "Ézéchiel", "Daniel", "Osée", "Joël", "Amos",
  "Abdias", "Jonas", "Michée", "Nahum", "Habacuc", "Sophonie", "Aggée", "Zacharie",
  "Malachie", "Matthieu", "Marc", "Luc", "Jean", "Actes", "Romains", "1 Corinthiens",
  "2 Corinthiens", "Galates", "Éphésiens", "Philippiens", "Colossiens", "1 Thessaloniciens",
  "2 Thessaloniciens", "1 Timothée", "2 Timothée", "Tite", "Philémon", "Hébreux", "Jacques",
  "1 Pierre", "2 Pierre", "1 Jean", "2 Jean", "3 Jean", "Jude", "Apocalypse",
  // Yoruba book names to match references like "Johanu 3:16"
  "Gẹnẹsisi", "Genesisi", "Eksodu", "Lefitiku", "Numeri", "Deuteronomi", "Joṣua", "Josua",
  "Onidajọ", "Onidajo", "Rutu", "1 Samuẹli", "2 Samuẹli", "1 Samueli", "2 Samueli",
  "1 Ọba", "2 Ọba", "1 Oba", "2 Oba", "1 Kronika", "2 Kronika", "Esra", "Nehemiah", "Esteri",
  "Jobu", "Saamu", "Orin Dafidi", "Òwe", "Owe", "Oniwaasu", "Orin Solomoni", "Isaiah",
  "Jeremiah", "Ẹkún Jeremiah", "Ekun Jeremiah", "Esekiẹli", "Esekieli", "Daniẹli", "Danieli",
  "Hosea", "Joẹli", "Joeli", "Amosi", "Obadiah", "Jona", "Mika", "Nahumu", "Habakuku",
  "Sefaniah", "Hagai", "Sekariah", "Malaki", "Matiu", "Matteu", "Marku", "Luku", "Johanu",
  "Johannu", "Ìṣe àwọn Aposteli", "Ise Awon Aposteli", "Ise Aposteli", "Romu",
  "1 Kọrinti", "2 Kọrinti", "1 Korinti", "2 Korinti", "Galatia", "Efesu", "Filipi", "Kolose",
  "1 Tẹsalonika", "2 Tẹsalonika", "1 Tesalonika", "2 Tesalonika", "1 Timotiu", "2 Timotiu",
  "Titu", "Filemoni", "Heberu", "Jakọbu", "Jakobu", "1 Peteru", "2 Peteru",
  "1 Johanu", "2 Johanu", "3 Johanu", "1 Johannu", "2 Johannu", "3 Johannu",
  "Juda", "Ìfihàn", "Ifihan"
];

const bookPattern = books.map(b => b.replace(/\s+/g, '\\s+')).join('|');
const bibleRegex = new RegExp(`(?<![\\p{L}\\p{N}])(?:${bookPattern})\\s+\\d{1,3}:\\d{1,3}(?:-\\d{1,3})?\\b`, 'giu');

const YORUBA_BOOK_MAP: Record<string, string> = {
  "Gẹnẹsisi": "GEN", "Genesisi": "GEN", "Genesis": "GEN",
  "Eksodu": "EXO", "Exodus": "EXO",
  "Lefitiku": "LEV", "Leviticus": "LEV",
  "Numeri": "NUM", "Numbers": "NUM",
  "Deuteronomi": "DEU", "Deuteronomy": "DEU",
  "Joṣua": "JOS", "Josua": "JOS", "Joshua": "JOS",
  "Onidajọ": "JDG", "Onidajo": "JDG", "Judges": "JDG",
  "Rutu": "RUT", "Ruth": "RUT",
  "1 Samuẹli": "1SA", "1 Samueli": "1SA", "1 Samuel": "1SA",
  "2 Samuẹli": "2SA", "2 Samueli": "2SA", "2 Samuel": "2SA",
  "1 Ọba": "1KI", "1 Oba": "1KI", "1 Kings": "1KI",
  "2 Ọba": "2KI", "2 Oba": "2KI", "2 Kings": "2KI",
  "1 Kronika": "1CH", "1 Chronicles": "1CH",
  "2 Kronika": "2CH", "2 Chronicles": "2CH",
  "Esra": "EZR", "Ezra": "EZR",
  "Nehemiah": "NEH",
  "Esteri": "EST", "Esther": "EST",
  "Jobu": "JOB", "Job": "JOB",
  "Saamu": "PSA", "Orin Dafidi": "PSA", "Psalm": "PSA", "Psalms": "PSA",
  "Òwe": "PRO", "Owe": "PRO", "Proverbs": "PRO",
  "Oniwaasu": "ECC", "Ecclesiastes": "ECC",
  "Orin Solomoni": "SNG", "Song of Solomon": "SNG",
  "Isaiah": "ISA",
  "Jeremiah": "JER",
  "Ẹkún Jeremiah": "LAM", "Ekun Jeremiah": "LAM", "Lamentations": "LAM",
  "Esekiẹli": "EZK", "Esekieli": "EZK", "Ezekiel": "EZK",
  "Daniẹli": "DAN", "Danieli": "DAN", "Daniel": "DAN",
  "Hosea": "HOS",
  "Joẹli": "JOL", "Joeli": "JOL", "Joel": "JOL",
  "Amosi": "AMO", "Amos": "AMO",
  "Obadiah": "OBA",
  "Jona": "JON", "Jonah": "JON",
  "Mika": "MIC", "Micah": "MIC",
  "Nahumu": "NAM", "Nahum": "NAM",
  "Habakuku": "HAB", "Habakkuk": "HAB",
  "Sefaniah": "ZEP", "Zephaniah": "ZEP",
  "Hagai": "HAG", "Haggai": "HAG",
  "Sekariah": "ZEC", "Zechariah": "ZEC",
  "Malaki": "MAL", "Malachi": "MAL",
  "Matiu": "MAT", "Matteu": "MAT", "Matthew": "MAT",
  "Marku": "MRK", "Mark": "MRK",
  "Luku": "LUK", "Luke": "LUK",
  "Johanu": "JHN", "Johannu": "JHN", "John": "JHN",
  "Ìṣe àwọn Aposteli": "ACT", "Ise Awon Aposteli": "ACT", "Ise Aposteli": "ACT", "Acts": "ACT",
  "Romu": "ROM", "Romans": "ROM",
  "1 Kọrinti": "1CO", "1 Korinti": "1CO", "1 Corinthians": "1CO",
  "2 Kọrinti": "2CO", "2 Korinti": "2CO", "2 Corinthians": "2CO",
  "Galatia": "GAL", "Galatians": "GAL",
  "Efesu": "EPH", "Ephesians": "EPH",
  "Filipi": "PHP", "Philippians": "PHP",
  "Kolose": "COL", "Colossians": "COL",
  "1 Tẹsalonika": "1TH", "1 Tesalonika": "1TH", "1 Thessalonians": "1TH",
  "2 Tẹsalonika": "2TH", "2 Tesalonika": "2TH", "2 Thessalonians": "2TH",
  "1 Timotiu": "1TI", "1 Timothy": "1TI",
  "2 Timotiu": "2TI", "2 Timothy": "2TI",
  "Titu": "TIT", "Titus": "TIT",
  "Filemoni": "PHM", "Philemon": "PHM",
  "Heberu": "HEB", "Hebrews": "HEB",
  "Jakọbu": "JAS", "Jakobu": "JAS", "James": "JAS",
  "1 Peteru": "1PE", "1 Peter": "1PE",
  "2 Peteru": "2PE", "2 Peter": "2PE",
  "1 Johanu": "1JN", "1 Johannu": "1JN", "1 John": "1JN",
  "2 Johanu": "2JN", "2 Johannu": "2JN", "2 John": "2JN",
  "3 Johanu": "3JN", "3 Johannu": "3JN", "3 John": "3JN",
  "Juda": "JUD", "Jude": "JUD",
  "Ìfihàn": "REV", "Ifihan": "REV", "Revelation": "REV"
};

const FRENCH_BOOK_MAP: Record<string, string> = {
  "Genèse": "GEN", "Exode": "EXO", "Lévitique": "LEV", "Nombres": "NUM", "Deutéronome": "DEU",
  "Josué": "JOS", "Juges": "JDG", "Ruth": "RUT", "1 Samuel": "1SA", "2 Samuel": "2SA",
  "1 Rois": "1KI", "2 Rois": "2KI", "1 Chroniques": "1CH", "2 Chroniques": "2CH", "Esdras": "EZR",
  "Néhémie": "NEH", "Esther": "EST", "Job": "JOB", "Psaumes": "PSA", "Proverbes": "PRO",
  "Ecclésiaste": "ECC", "Cantique des Cantiques": "SNG", "Ésaïe": "ISA", "Jérémie": "JER",
  "Lamentations": "LAM", "Ézéchiel": "EZK", "Daniel": "DAN", "Osée": "HOS", "Joël": "JOL",
  "Amos": "AMO", "Abdias": "OBA", "Jonas": "JON", "Michée": "MIC", "Nahum": "NAM",
  "Habacuc": "HAB", "Sophonie": "ZEP", "Aggée": "HAG", "Zacharie": "ZEC", "Malachie": "MAL",
  "Matthieu": "MAT", "Marc": "MRK", "Luc": "LUK", "Jean": "JHN", "Actes": "ACT",
  "Romains": "ROM", "1 Corinthiens": "1CO", "2 Corinthiens": "2CO", "Galates": "GAL",
  "Éphésiens": "EPH", "Philippiens": "PHP", "Colossiens": "COL", "1 Thessaloniciens": "1TH",
  "2 Thessaloniciens": "2TH", "1 Timothée": "1TI", "2 Timothée": "2TI", "Tite": "TIT",
  "Philémon": "PHM", "Hébreux": "HEB", "Jacques": "JAS", "1 Pierre": "1PE",
  "2 Pierre": "2PE", "1 Jean": "1JN", "2 Jean": "2JN", "3 Jean": "3JN", "Jude": "JUD",
  "Apocalypse": "REV"
};

export function BibleReferencePopover({ reference, language = 'english' }: { reference: string, language?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [verses, setVerses] = useState<{verse: number, text: string}[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const popoverRef = useRef<HTMLSpanElement>(null);
  const triangleRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (isOpen && popoverRef.current && triangleRef.current && typeof window !== 'undefined') {
      // Reset transforms to default centering
      popoverRef.current.style.transform = 'translateX(-50%)';
      triangleRef.current.style.transform = 'translateX(-50%) rotate(45deg)';

      const rect = popoverRef.current.getBoundingClientRect();
      const padding = 16;
      let shift = 0;

      if (rect.left < padding) {
        shift = padding - rect.left;
      } else if (rect.right > window.innerWidth - padding) {
        shift = window.innerWidth - padding - rect.right;
      }

      if (shift !== 0) {
        popoverRef.current.style.transform = `translateX(calc(-50% + ${shift}px))`;
        // Invert the shift on the triangle so it still points directly at the link
        triangleRef.current.style.transform = `translateX(calc(-50% - ${shift}px)) rotate(45deg)`;
      }
    }
  }, [isOpen, verses, errorMsg, loading]);

  const toggleOpen = async () => {
    if (!isOpen && !verses && !errorMsg) {
      setLoading(true);
      setErrorMsg(null);
      try {
        if (language === 'french' || language === 'yoruba') {
          const bookMap = language === 'french' ? FRENCH_BOOK_MAP : YORUBA_BOOK_MAP;
          const translationId = language === 'french' ? 'fra_lsg' : 'yor_bib';
          let found = false;
          for (const [book, id] of Object.entries(bookMap)) {
            const regex = new RegExp(`^(${book.replace(/\s+/g, '\\s+')})\\s+(\\d+):(\\d+)(?:-(\\d+))?$`, 'i');
            const match = reference.trim().match(regex);
            if (match) {
              const chapter = parseInt(match[2]);
              const startVerse = parseInt(match[3]);
              const endVerse = match[4] ? parseInt(match[4]) : startVerse;
              
              const res = await fetch(`https://bible.helloao.org/api/${translationId}/${id}/${chapter}.json`);
              if (res.ok) {
                const data = await res.json();
                const fetchedVerses = (data.chapter?.content || [])
                  .filter((item: any) => item.type === "verse")
                  .filter((v: any) => {
                     const vNum = parseInt(v.number);
                     return vNum >= startVerse && vNum <= endVerse;
                  })
                  .map((v: any) => ({
                     verse: parseInt(v.number),
                     text: v.content.filter((c: any) => typeof c === "string").join(""),
                  }));
                
                if (fetchedVerses.length > 0) {
                  setVerses(fetchedVerses);
                  found = true;
                }
              }
              break; 
            }
          }
          if (!found) {
             setErrorMsg(`Scripture not found in ${language === 'french' ? 'French' : 'Yoruba'} translation.`);
          }
        } else {
          const translation = 'kjv'; 
          const res = await fetch(`https://bible-api.com/${encodeURIComponent(reference)}?translation=${translation}`);
          const data = await res.json();
          if (data.verses) {
            setVerses(data.verses);
          } else {
            setErrorMsg("Scripture not found.");
          }
        }
      } catch (e) {
        setErrorMsg("Could not load scripture.");
      } finally {
        setLoading(false);
      }
    }
    setIsOpen(!isOpen);
  };

  return (
    <span className="relative inline-block mx-1">
      <span 
        onClick={toggleOpen}
        className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-red-50 text-red-700 rounded font-medium shadow-sm border border-red-100 cursor-pointer hover:bg-red-100 hover:text-red-900 transition-colors"
        title="Click to read scripture"
      >
        {reference}
        <BookOpen size={14} className="inline" />
      </span>
      {isOpen && (
        <span ref={popoverRef} className="absolute z-50 top-full mt-2 left-1/2 -translate-x-1/2 w-64 sm:w-80 p-4 bg-white border border-gray-100 rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] text-sm text-gray-800 text-left font-normal leading-relaxed block cursor-auto">
          <span ref={triangleRef} className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-t border-l border-gray-100 block"></span>
          <span className="flex justify-between items-center mb-2 border-b border-gray-100 pb-2 relative z-10">
            <span className="font-bold text-red-700">{reference}</span>
            <button onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} className="text-gray-400 hover:text-red-600 transition-colors flex items-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </span>
          <span className="relative z-10 max-h-48 overflow-y-auto pr-2 block">
            {loading ? (
              <span className="flex justify-center py-4">
                <span className="w-5 h-5 border-2 border-red-600 border-t-transparent rounded-full animate-spin block"></span>
              </span>
            ) : errorMsg ? (
              <span className="whitespace-pre-wrap block text-red-600">{errorMsg}</span>
            ) : verses ? (
              <span className="block space-y-2">
                {verses.map((v, i) => (
                  <span key={i} className="block">
                    <sup className="font-bold text-red-600 mr-1">{v.verse}</sup>
                    {v.text.trim()}
                  </span>
                ))}
              </span>
            ) : null}
          </span>
        </span>
      )}
    </span>
  );
}

export function formatWithBibleLinks(text: string | null | undefined, language: string = 'english') {
  if (!text) return text;
  
  const parts = [];
  let lastIndex = 0;
  let match;

  bibleRegex.lastIndex = 0;

  while ((match = bibleRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const reference = match[0];
    parts.push(
      <BibleReferencePopover key={match.index} reference={reference} language={language} />
    );
    lastIndex = bibleRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}
