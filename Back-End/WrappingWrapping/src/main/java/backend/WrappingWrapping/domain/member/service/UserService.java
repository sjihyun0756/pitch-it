package backend.WrappingWrapping.domain.member.service;

import backend.WrappingWrapping.domain.member.User;
import backend.WrappingWrapping.domain.member.dto.UserConverter;
import backend.WrappingWrapping.domain.member.dto.UserRequest;
import backend.WrappingWrapping.domain.member.dto.UserResponse;
import backend.WrappingWrapping.domain.member.repository.UserRepository;
import backend.WrappingWrapping.response.exception.GeneralException;
import backend.WrappingWrapping.response.status.ErrorStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository repository;
    private final UserConverter userConverter;

    @Transactional
    public UserResponse.JoinResponse join(UserRequest.JoinDTO request) {
        Optional.of(request.getEmail())
                .filter(email -> !repository.existsByEmail(email))
                .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_DUPLICATE_BY_EMAIL));
        User newUser = userConverter.toEntity(request);

        User savedUser = repository.save(newUser);

        return userConverter.toJoinResponse(savedUser);
    }

    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }
}
