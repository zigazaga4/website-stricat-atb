import React from 'react';

export default function VerifySuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-24 w-24 flex items-center justify-center rounded-full bg-indigo-500 text-white text-4xl">
            📈
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Verificare reușită
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Adresa dumneavoastră de email a fost verificată cu succes!
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Pași următori:</h3>

          <div className="space-y-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-indigo-500 text-white font-bold">
                  1
                </div>
              </div>
              <div className="ml-4">
                <p className="text-base text-gray-700">
                  Deschideți aplicația AllTradeBot pe dispozitivul dumneavoastră
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-indigo-500 text-white font-bold">
                  2
                </div>
              </div>
              <div className="ml-4">
                <p className="text-base text-gray-700">
                  Apăsați butonul "VERIFICĂ STATUSUL" în ecranul de verificare
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-8 w-8 rounded-full bg-indigo-500 text-white font-bold">
                  3
                </div>
              </div>
              <div className="ml-4">
                <p className="text-base text-gray-700">
                  Continuați să utilizați aplicația
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <a
            href="alltradebot://"
            className="inline-block bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors duration-300"
          >
            Deschide Aplicația AllTradeBot
          </a>
          <p className="mt-4 text-sm text-gray-600">
            Vă mulțumim pentru utilizarea AllTradeBot!
          </p>
        </div>
      </div>
    </div>
  );
}
