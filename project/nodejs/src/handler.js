'use strict';

const resolvePath = (event = {}) => (
  event?.requestContext?.resourcePath ||
  event?.requestContext?.http?.path ||
  event?.rawPath ||
  event?.path ||
  '/'
);

const resolveMethod = (event = {}) => (
  event?.requestContext?.httpMethod ||
  event?.requestContext?.http?.method ||
  event?.httpMethod ||
  'GET'
);

exports.handler = async (event = {}) => {
  const name = event?.queryStringParameters?.name || 'Lambda';
  const body = {
    message: `Hello, ${name} from Node.js (zip)!`,
    path: resolvePath(event),
    method: resolveMethod(event),
  };

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  };
};
