import React from "react";
import { Hymn } from "./types";

export const HymnDetail: React.FC<{ hymn: Hymn; onClose: () => void }> = ({
  hymn,
  onClose,
}) => {
  const chorus = hymn.chorus?.trim();

  const chorusBlock = chorus ? (
    <div
      className="leading-relaxed bg-red-50/70 border-l-4 rounded-r-xl p-4"
      style={{ borderLeftColor: "#9f0712" }}
    >
      <p
        className="font-bold text-xs uppercase tracking-wider mb-2"
        style={{ color: "#9f0712" }}
      >
        Chorus
      </p>
      <p className="text-gray-900 italic font-medium whitespace-pre-line">
        {chorus}
      </p>
    </div>
  ) : null;

  return (
    <>
      <div
        className="fixed inset-0 bg-[#263b51]/40 backdrop-blur-md flex items-center justify-center p-4 z-50"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-3xl font-bold text-black">{hymn.title}</h2>
                <span
                  className="text-lg font-medium px-3 py-1 rounded-full"
                  style={{ backgroundColor: "#9f0712", color: "white" }}
                >
                  #{hymn.number}
                </span>
              </div>
              {hymn.tune && <p className="text-gray-600">Tune: {hymn.tune}</p>}
              {hymn.author && <p className="text-gray-600">By {hymn.author}</p>}
              {hymn.bibleVerse && (
                <p className="text-gray-500 italic mt-2">{hymn.bibleVerse}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-black text-2xl font-bold ml-4"
            >
              ×
            </button>
          </div>

          <div className="p-6">
            {hymn.verses && hymn.verses.length > 0 ? (
              <div className="space-y-6">
                {hymn.verses.map((verse, index) => (
                  <React.Fragment key={verse.number}>
                    <div className="leading-relaxed">
                      <p className="font-semibold text-gray-700 mb-2">
                        {verse.stanza
                          ? `Stanza ${verse.stanza}`
                          : `Verse ${verse.number}`}
                      </p>
                      <p className="text-gray-900 whitespace-pre-line">
                        {verse.text}
                      </p>
                    </div>
                    {index === 0 && chorusBlock}
                  </React.Fragment>
                ))}
              </div>
            ) : chorusBlock ? (
              chorusBlock
            ) : (
              <p className="text-gray-500 italic">No verses available</p>
            )}

            {hymn.tags && hymn.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-gray-200">
                {hymn.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
