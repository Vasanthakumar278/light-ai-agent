const axios = require('axios');

async function testToken() {
    const token = 'IGAA7uVaWvZAclBZAGJsVHQ2a3BRVXQzZATV6bEEwQmxPVjZAFdll4ZA0RxSXF5Y3UzQy14NjdoMERhSG54UDRibUhneDYxVkZA3TUxiVkl2QWxBYjdGcnpKVjZAXel9xNzRuSGVaTFFvQlgxeGU5Nm9tbThfVklwc2xXSlBIcWtKMWZAEawZDZD';
    try {
        console.log('Testing Instagram Basic Display API...');
        const res = await axios.get(`https://graph.instagram.com/me?fields=id,username,account_type&access_token=${token}`);
        console.log('Success!', res.data);
    } catch (e) {
        console.error('Basic Display failed:', e.response ? e.response.data : e.message);
    }
}

testToken();
