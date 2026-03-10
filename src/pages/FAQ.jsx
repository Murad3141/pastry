import React from 'react';
import Header from '../components/Common/Header';

const FAQ = () => {
  const faqData = [
    {
      question: "Zowel de Mondriaan als Hart worden op de website omschreven als chocoladetaart. Is er verschil in smaak?",
      answer: "Ja, er is zeker een verschil! De Mondriaan is een artistieke mix van melk en pure chocolade met een modernistische twist, terwijl de Hart taart een meer klassieke, verleidelijke mix van chocolade en cremeux is. Beiden zijn heerlijk, maar hebben hun eigen unieke karakter."
    },
    {
      question: "Hoe kan ik een bestelling plaatsen?",
      answer: "U kunt eenvoudig via onze website een taart selecteren, aan uw winkelwagen toevoegen en afrekenen. Als u voor 16:00 uur bestelt, wordt uw taart de volgende dag geleverd (behalve op zondag)."
    },
    {
      question: "Bezorgen jullie door heel Nederland?",
      answer: "Ja, wij bezorgen onze luxe taarten door heel Nederland."
    }
    // Add more FAQ items as needed based on the original site
  ];

  return (
    <div className="faq-page">
      <Header />
      <div className="container">
        <h1 className="page-title">FAQ</h1>
        <div className="faq-list">
          {faqData.map((item, index) => (
            <div key={index} className="faq-item">
              <h3 className="faq-question">{item.question}</h3>
              <p className="faq-answer">{item.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
