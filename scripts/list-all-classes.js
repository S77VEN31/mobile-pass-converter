const { JWT } = require('google-auth-library');
const { Gaxios } = require('gaxios');
const fs = require('fs');

const serviceAccountFile = './google-service-account.json';
const credentials = JSON.parse(fs.readFileSync(serviceAccountFile, 'utf8'));
const issuerId = '3388000000022259037';

const classTypes = [
  { name: 'Offer', endpoint: 'offerClass' },
  { name: 'Loyalty', endpoint: 'loyaltyClass' },
  { name: 'Event Ticket', endpoint: 'eventTicketClass' },
  { name: 'Generic', endpoint: 'genericClass' },
  { name: 'Flight', endpoint: 'flightClass' },
  { name: 'Transit', endpoint: 'transitClass' }
];

async function listAllClasses() {
  try {
    const jwtClient = new JWT({
      email: credentials.client_email,
      key: credentials.private_key,
      scopes: ['https://www.googleapis.com/auth/wallet_object.issuer'],
    });

    const token = await jwtClient.getAccessToken();
    const httpClient = new Gaxios();

    console.log('🔍 Listing ALL classes in Google Wallet...\n');
    console.log(`Issuer ID: ${issuerId}\n`);
    console.log('='.repeat(80));

    let totalFound = 0;

    for (const classType of classTypes) {
      console.log(`\n📦 ${classType.name} Classes:`);
      console.log('-'.repeat(80));

      try {
        const url = `https://walletobjects.googleapis.com/walletobjects/v1/${classType.endpoint}?issuerId=${issuerId}`;
        
        const response = await httpClient.request({
          url: url,
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token.token}`,
          },
        });

        if (response.data && response.data.resources && response.data.resources.length > 0) {
          console.log(`✅ Found ${response.data.resources.length} class(es):\n`);
          
          response.data.resources.forEach((cls, index) => {
            console.log(`${index + 1}. Full ID: ${cls.id}`);
            console.log(`   Issuer: ${cls.issuerName || cls.provider || 'N/A'}`);
            console.log(`   Title: ${cls.localizedTitle?.defaultValue?.value || cls.programName || cls.eventName || cls.title || 'N/A'}`);
            console.log('');
            totalFound++;
          });
        } else {
          console.log('⚪ No classes found');
        }
      } catch (error) {
        if (error.response?.status === 404) {
          console.log('⚪ No classes found (404)');
        } else {
          console.log(`❌ Error: ${error.response?.status} - ${error.response?.data?.error?.message || error.message}`);
        }
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log(`\n📊 Total classes found: ${totalFound}\n`);

  } catch (error) {
    console.error('❌ Fatal error:', error.message);
  }
}

listAllClasses();
