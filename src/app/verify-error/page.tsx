import React from 'react';

export default function VerifyErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-24 w-24 flex items-center justify-center rounded-full bg-red-500 text-white text-4xl">
            ⚖️
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Verificare eșuată
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Verificarea adresei de email a eșuat. Link-ul este invalid sau a expirat.
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Vă rugăm să încercați din nou:</h3>

          <div className="space-y-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-red-500 text-white font-bold">
                  1
                </div>
              </div>
              <div className="ml-4">
                <p className="text-base text-gray-700">
                  Deschideți aplicația JustHemis pe dispozitivul dumneavoastră
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-red-500 text-white font-bold">
                  2
                </div>
              </div>
              <div className="ml-4">
                <p className="text-base text-gray-700">
                  Navigați la ecranul de verificare email
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-red-500 text-white font-bold">
                  3
                </div>
              </div>
              <div className="ml-4">
                <p className="text-base text-gray-700">
                  Apăsați butonul "RETRIMITE EMAIL" pentru a primi un nou link
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <a
            href="justhemis://"
            className="inline-block bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors duration-300"
          >
            Deschide Aplicația JustHemis
          </a>
          <p className="mt-4 text-sm text-gray-600">
            Dacă problema persistă, vă rugăm să contactați echipa de suport.
          </p>
        </div>
      </div>
    </div>
  );
}
