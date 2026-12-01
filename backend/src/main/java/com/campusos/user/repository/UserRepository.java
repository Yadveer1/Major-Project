package com.campusos.user.repository;

import com.campusos.user.model.RoleType;
import com.campusos.user.model.User;
import com.campusos.user.model.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    Optional<User> findByPublicId(String publicId);

    boolean existsByEmailIgnoreCase(String email);

    List<User> findAllByRoleName(RoleType roleName);

    List<User> findAllByDepartmentId(Long departmentId);

    List<User> findAllByDepartmentIdAndRoleName(Long departmentId, RoleType roleName);

    Page<User> findAllByStatus(UserStatus status, Pageable pageable);

    @Query("SELECT u FROM User u WHERE " +
            "(:status IS NULL OR u.status = :status) AND " +
            "(:role IS NULL OR u.role.name = :role) AND " +
            "(:deptId IS NULL OR u.department.id = :deptId) AND " +
            "(CAST(:query AS string) IS NULL OR LOWER(u.name) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')))")
    Page<User> searchUsers(
            @Param("query") String query,
            @Param("role") RoleType role,
            @Param("deptId") Long deptId,
            @Param("status") UserStatus status,
            Pageable pageable);
}
