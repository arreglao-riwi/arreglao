import { BadRequestException } from '@nestjs/common';
import { AuthenticatedRequest } from '../../../auth/interface/http/authenticated-request.js';
import { CreateServiceRequestUseCase } from '../../application/use-cases/create-service-request.use-case.js';
import { ServiceRequestsController } from './service-requests.controller.js';

describe('ServiceRequestsController', () => {
  const execute = vi.fn();
  let controller: ServiceRequestsController;
  const request = { user: { user_id: 'client-id', role: 'CLIENT' } } as AuthenticatedRequest;

  beforeEach(() => {
    vi.clearAllMocks();
    controller = new ServiceRequestsController({ execute } as unknown as CreateServiceRequestUseCase);
    execute.mockResolvedValue({ id: 'request-id', status: 'OPEN' });
  });

  it('creates a request without photo during storage integration, as the schema allows a nullable URL', async () => {
    await expect(controller.create(request, {
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: ' Calle 10 #20-30 ',
      zoneId: '2',
    })).resolves.toEqual({ id: 'request-id', status: 'OPEN' });

    expect(execute).toHaveBeenCalledWith({
      clientId: 'client-id',
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: 'Calle 10 #20-30',
      zoneId: 2,
    });
  });

  it('passes validated image bytes to the application, never a client-provided URL', async () => {
    const bytes = Buffer.from([0xff, 0xd8, 0xff, 0x00]);

    await controller.create(request, {
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: 'Calle 10 #20-30',
      zoneId: '2',
    }, { buffer: bytes, mimetype: 'image/jpeg', size: bytes.length });

    expect(execute).toHaveBeenCalledWith(expect.objectContaining({ damagePhoto: bytes }));
    expect(execute.mock.calls[0][0]).not.toHaveProperty('damagePhotoUrl');
  });

  it('rejects invalid fields and image content before invoking the use case', async () => {
    expect(() => controller.create(request, {
      description: 'short',
      serviceAddress: 'Calle 10',
      zoneId: 'not-a-number',
    })).toThrow(BadRequestException);

    expect(() => controller.create(request, {
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: 'Calle 10 #20-30',
      zoneId: '2',
      damagePhotoUrl: 'https://attacker.example/file.jpg',
    })).toThrow(BadRequestException);

    expect(() => controller.create(request, {
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: 'Calle 10 #20-30',
      zoneId: '2',
    }, { buffer: Buffer.from('not an image'), mimetype: 'image/jpeg', size: 12 }))
      .toThrow(BadRequestException);

    expect(execute).not.toHaveBeenCalled();
  });
});